import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Load variables from backend/.env into environment variables
load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://bookstore_user:bookstore_password@localhost:5432/bookstore_db",
)

# Create the SQLAlchemy engine that connects to PostgreSQL
engine = create_engine(DATABASE_URL)

# Each request gets its own database session from SessionLocal
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class that all database model classes inherit from
Base = declarative_base()


def get_db():
    """Provide a database session for each request and close it afterward."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
