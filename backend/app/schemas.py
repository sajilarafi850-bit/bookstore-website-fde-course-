from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, field_validator


# ---------- Auth Schemas ----------

class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

    # Note: No 'role' field here, so any role sent by a client is ignored.

    @field_validator("name")
    @classmethod
    def name_must_not_be_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Name cannot be empty")
        return cleaned

    @field_validator("password")
    @classmethod
    def password_must_be_valid(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Password cannot be empty")
        if len(value) < 6:
            raise ValueError("Password must be at least 6 characters")
        return value


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def password_must_not_be_empty(cls, value: str) -> str:
        if not value or not value.strip():
            raise ValueError("Password cannot be empty")
        return value


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str

    model_config = ConfigDict(from_attributes=True)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ---------- Category Schemas ----------

class CategoryCreate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def name_must_not_be_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Category name cannot be empty")
        return cleaned


class CategoryResponse(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Book Schemas ----------

class BookResponse(BaseModel):
    id: int
    title: str
    author: str
    price: float
    stock: int
    category_id: int
    category_name: Optional[str] = None
    image: Optional[str] = None
    description: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# ---------- Order Schemas ----------

class OrderItemCreate(BaseModel):
    book_id: int
    quantity: int

    @field_validator("quantity")
    @classmethod
    def quantity_must_be_positive(cls, value: int) -> int:
        if value < 1:
            raise ValueError("Quantity must be at least 1")
        return value


class OrderCreate(BaseModel):
    address: str
    items: List[OrderItemCreate]

    @field_validator("address")
    @classmethod
    def address_must_not_be_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Delivery address cannot be empty")
        return cleaned

    @field_validator("items")
    @classmethod
    def items_must_not_be_empty(cls, value: List[OrderItemCreate]) -> List[OrderItemCreate]:
        if not value:
            raise ValueError("Order must contain at least one book")
        return value


class OrderItemResponse(BaseModel):
    id: int
    book_id: int
    book_title: Optional[str] = None
    quantity: int
    price: float

    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    user_id: int
    user_name: Optional[str] = None
    user_email: Optional[str] = None
    total: float
    address: str
    status: str
    items: List[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)


class OrderStatusUpdate(BaseModel):
    status: Literal["pending", "shipped", "delivered"]
