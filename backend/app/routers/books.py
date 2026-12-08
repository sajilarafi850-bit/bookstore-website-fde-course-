from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Book, Category
from app.schemas import BookResponse, CategoryResponse

router = APIRouter(tags=["Books & Categories"])


@router.get("/books", response_model=List[BookResponse])
def list_books(
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    """List books with optional search by title/author and filter by category."""
    query = db.query(Book)

    if category_id is not None:
        query = query.filter(Book.category_id == category_id)

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(or_(Book.title.ilike(term), Book.author.ilike(term)))

    return query.order_by(Book.id.asc()).all()


@router.get("/books/{book_id}", response_model=BookResponse)
def get_book(book_id: int, db: Session = Depends(get_db)):
    """Return details for a single book by ID."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )
    return book


@router.get("/categories", response_model=List[CategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    """Return all book categories."""
    return db.query(Category).order_by(Category.id.asc()).all()
