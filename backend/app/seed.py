from app.database import SessionLocal
from app.models import Book, Category, User
from app.security import hash_password


def seed_database():
    """Insert initial admin, 4 categories, and 8 books if the database is empty."""
    db = SessionLocal()
    try:
        # 1. Seed default admin user
        admin = db.query(User).filter(User.email == "admin@bookstore.com").first()
        if not admin:
            admin = User(
                name="Admin",
                email="admin@bookstore.com",
                password=hash_password("admin123"),
                role="admin",
            )
            db.add(admin)
            db.commit()

        # 2. Seed 4 categories if none exist
        if db.query(Category).count() == 0:
            category_names = ["Fiction", "Programming", "Science", "Business"]
            categories = [Category(name=name) for name in category_names]
            db.add_all(categories)
            db.commit()

        # 3. Seed 8 books if none exist
        if db.query(Book).count() == 0:
            categories = {c.name: c.id for c in db.query(Category).all()}

            sample_books = [
                {
                    "title": "The Midnight Library",
                    "author": "Matt Haig",
                    "price": 350,
                    "stock": 12,
                    "category_id": categories["Fiction"],
                    "description": "A novel about choices, regrets, and finding a life worth living.",
                },
                {
                    "title": "The Alchemist",
                    "author": "Paulo Coelho",
                    "price": 12.50,
                    "stock": 15,
                    "category_id": categories["Fiction"],
                    "description": "A young shepherd travels in search of treasure and discovers his destiny.",
                },
                {
                    "title": "Python Crash Course",
                    "author": "Eric Matthes",
                    "price": 29.99,
                    "stock": 10,
                    "category_id": categories["Programming"],
                    "description": "A hands-on, project-based introduction to programming in Python.",
                },
                {
                    "title": "Clean Code",
                    "author": "Robert C. Martin",
                    "price": 34.99,
                    "stock": 8,
                    "category_id": categories["Programming"],
                    "description": "Practical principles and examples for writing readable, maintainable code.",
                },
                {
                    "title": "A Brief History of Time",
                    "author": "Stephen Hawking",
                    "price": 16.99,
                    "stock": 9,
                    "category_id": categories["Science"],
                    "description": "An accessible journey through black holes, space, and the origin of the universe.",
                },
                {
                    "title": "Cosmos",
                    "author": "Carl Sagan",
                    "price": 18.50,
                    "stock": 7,
                    "category_id": categories["Science"],
                    "description": "An exploration of astronomy, human curiosity, and our place in the universe.",
                },
                {
                    "title": "Atomic Habits",
                    "author": "James Clear",
                    "price": 19.99,
                    "stock": 20,
                    "category_id": categories["Business"],
                    "description": "Small daily changes that compound into remarkable personal and work results.",
                },
                {
                    "title": "Zero to One",
                    "author": "Peter Thiel",
                    "price": 17.99,
                    "stock": 11,
                    "category_id": categories["Business"],
                    "description": "Notes on startups, innovation, and building companies that create new value.",
                },
            ]

            for item in sample_books:
                db.add(Book(**item))
            db.commit()
    finally:
        db.close()
