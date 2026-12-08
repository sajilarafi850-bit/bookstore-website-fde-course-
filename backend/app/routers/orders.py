from typing import Dict, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Book, Order, OrderItem, User
from app.schemas import OrderCreate, OrderResponse
from app.security import get_current_user

router = APIRouter(tags=["Orders"])


@router.post("/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Place a new order. Total is calculated on the server from database prices."""
    # Combine duplicate book IDs in case the same book appears twice in the request
    requested_quantities: Dict[int, int] = {}
    for item in payload.items:
        requested_quantities[item.book_id] = requested_quantities.get(item.book_id, 0) + item.quantity

    total = 0.0
    order_items_to_create: List[OrderItem] = []

    for book_id, quantity in requested_quantities.items():
        book = db.query(Book).filter(Book.id == book_id).first()
        if not book:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Book with id {book_id} not found",
            )

        if book.stock < quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Not enough stock for '{book.title}' (available: {book.stock})",
            )

        # Reduce book stock and calculate total using the database price
        book.stock -= quantity
        total += book.price * quantity
        order_items_to_create.append(
            OrderItem(book_id=book.id, quantity=quantity, price=book.price)
        )

    order = Order(
        user_id=current_user.id,
        total=round(total, 2),
        address=payload.address,
        status="pending",
        items=order_items_to_create,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("/my-orders", response_model=List[OrderResponse])
def get_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return all orders placed by the logged-in user."""
    return (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.id.desc())
        .all()
    )
