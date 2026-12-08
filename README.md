# Bookstore Web App

A beginner-friendly full-stack bookstore built with **FastAPI**, **PostgreSQL (Docker)**, **React + Vite**, and **Tailwind CSS**.

---

## 1. Start PostgreSQL with Docker

From the `bookstore/` folder:

```powershell
docker compose up -d
```

This starts PostgreSQL on `localhost:5432`.

---

## 2. Run the Backend (FastAPI + Uvicorn)

From the `bookstore/backend/` folder:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

- API runs at: `http://localhost:8000`
- Swagger API docs: `http://localhost:8000/docs`
- On first startup, FastAPI creates the database tables and seeds 1 admin, 4 categories, and 8 books.

---

## 3. Run the Frontend (React + Vite)

From the `bookstore/frontend/` folder:

```powershell
npm install
npm run dev
```

- Frontend runs at: `http://localhost:5173`

---

## 4. DBeaver Connection Details

Create a new **PostgreSQL** connection in DBeaver with these values (matching `docker-compose.yml` and `backend/.env`):

- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `bookstore_db`
- **Username**: `bookstore_user`
- **Password**: `bookstore_password`

---

## 5. Login Details

- **Admin Account** (use the **Admin** tab on `/login`):
  - **Email**: `admin@bookstore.com`
  - **Password**: `admin123`
- **Customer Account**:
  - Go to `/signup` to create a new customer account (role is always `'user'`), then use the **User** tab on `/login`.
