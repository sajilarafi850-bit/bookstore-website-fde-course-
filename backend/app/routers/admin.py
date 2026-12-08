import shutil
import uuid
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Book, Category, Order, OrderItem, User
from app.schemas import (
    BookResponse,
    CategoryCreate,
    CategoryResponse,
    OrderResponse,
    OrderStatusUpdate,
    UserResponse,
)
from app.security import require_admin

# Every route in this router requires a valid JWT token with role == 'admin'
router = APIRouter(
    prefix="/admin",
    tags=["Admin"],
    dependencies=[Depends(require_admin)],
)

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def save_image(image: UploadFile) -> str:
    """Validate and save an uploaded cover image into backend/uploads/."""
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    ext = Path(image.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image must be a .jpg, .jpeg, .png, .webp, or .gif file",
        )

    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = UPLOAD_DIR / filename
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    return f"/uploads/{filename}"


# ---------- Books Management ----------

@router.post("/books", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
def add_book(
    title: str = Form(...),
    author: str = Form(...),
    price: float = Form(...),
    stock: int = Form(...),
    category_id: int = Form(...),
    description: str = Form(""),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    """Create a new book (admin only, supports optional image upload)."""
    clean_title = title.strip()
    clean_author = author.strip()
    if not clean_title or not clean_author:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Title and author cannot be empty",
        )
    if price <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Price must be greater than 0",
        )
    if stock < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Stock cannot be negative",
        )

    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    image_path = save_image(image) if image and image.filename else None

    book = Book(
        title=clean_title,
        author=clean_author,
        price=round(price, 2),
        stock=stock,
        category_id=category_id,
        description=description.strip(),
        image=image_path,
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


@router.put("/books/{book_id}", response_model=BookResponse)
def update_book(
    book_id: int,
    title: Optional[str] = Form(None),
    author: Optional[str] = Form(None),
    price: Optional[float] = Form(None),
    stock: Optional[int] = Form(None),
    category_id: Optional[int] = Form(None),
    description: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    """Update an existing book (admin only, supports optional image replacement)."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )

    if title is not None:
        clean_title = title.strip()
        if not clean_title:
            raise HTTPException(status_code=400, detail="Title cannot be empty")
        book.title = clean_title

    if author is not None:
        clean_author = author.strip()
        if not clean_author:
            raise HTTPException(status_code=400, detail="Author cannot be empty")
        book.author = clean_author

    if price is not None:
        if price <= 0:
            raise HTTPException(status_code=400, detail="Price must be greater than 0")
        book.price = round(price, 2)

    if stock is not None:
        if stock < 0:
            raise HTTPException(status_code=400, detail="Stock cannot be negative")
        book.stock = stock

    if category_id is not None:
        category = db.query(Category).filter(Category.id == category_id).first()
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        book.category_id = category_id

    if description is not None:
        book.description = description.strip()

    if image and image.filename:
        book.image = save_image(image)

    db.commit()
    db.refresh(book)
    return book


@router.delete("/books/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db)):
    """Delete a book if it has not been ordered yet."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )

    used_in_order = db.query(OrderItem).filter(OrderItem.book_id == book_id).first()
    if used_in_order:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete a book that appears in existing orders",
        )

    db.delete(book)
    db.commit()
    return {"message": "Book deleted"}


# ---------- Categories Management ----------

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def add_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    """Create a new category (admin only)."""
    existing = db.query(Category).filter(Category.name.ilike(payload.name)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category already exists",
        )

    category = Category(name=payload.name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    """Delete a category if no books belong to it."""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    has_books = db.query(Book).filter(Book.category_id == category_id).first()
    if has_books:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete category that still has books",
        )

    db.delete(category)
    db.commit()
    return {"message": "Category deleted"}


# ---------- Users & Orders Management ----------

@router.get("/users", response_model=List[UserResponse])
def list_users(db: Session = Depends(get_db)):
    """List all registered users and admins."""
    return db.query(User).order_by(User.id.asc()).all()


@router.get("/orders", response_model=List[OrderResponse])
def list_all_orders(db: Session = Depends(get_db)):
    """List all customer orders (newest first)."""
    return db.query(Order).order_by(Order.id.desc()).all()


@router.put("/orders/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
):
    """Update an order's status ('pending', 'shipped', or 'delivered')."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order
