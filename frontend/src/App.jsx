import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { clearAuth, getSavedUser, saveAuth } from "./api";
import AdminLayout from "./components/AdminLayout";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import ToastContainer, { showToast } from "./components/Toast";
import Books from "./pages/Books";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import MyOrders from "./pages/MyOrders";
import Signup from "./pages/Signup";
import AdminBooks from "./pages/admin/Books";
import AdminCategories from "./pages/admin/Categories";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/Orders";
import AdminUsers from "./pages/admin/Users";

function loadSavedCart() {
  try {
    const raw = localStorage.getItem("cart");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function LayoutShell({ user, cartCount, onLogout, children }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isBooksRoute = location.pathname === "/books";

  if (isAdminRoute) {
    return (
      <>
        <AdminLayout user={user} onLogout={onLogout}>
          {children}
        </AdminLayout>
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#14110F] text-[#F7F1E8]">
      <Navbar user={user} cartCount={cartCount} onLogout={onLogout} />
      <main
        className={
          isBooksRoute
            ? "flex-1 w-full"
            : "flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10"
        }
      >
        {children}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(getSavedUser);
  const [cart, setCart] = useState(loadSavedCart);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  function handleLogin(authData) {
    saveAuth(authData);
    setUser(authData.user);
    showToast(`Welcome back, ${authData.user.name}!`, "success");
  }

  function handleLogout() {
    clearAuth();
    setUser(null);
    showToast("You have been logged out.", "success");
  }

  function handleAddToCart(book) {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === book.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + 1, book.stock);
        return prev.map((item) =>
          item.id === book.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        { id: book.id, title: book.title, price: book.price, stock: book.stock, quantity: 1 },
      ];
    });
    showToast(`Added "${book.title}" to cart.`, "success");
  }

  function handleUpdateQuantity(bookId, newQty) {
    if (newQty <= 0) {
      handleRemoveItem(bookId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === bookId
          ? { ...item, quantity: Math.min(newQty, item.stock || newQty) }
          : item
      )
    );
  }

  function handleRemoveItem(bookId) {
    setCart((prev) => prev.filter((item) => item.id !== bookId));
    showToast("Item removed from cart.", "success");
  }

  function handleClearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BrowserRouter>
      <LayoutShell user={user} cartCount={cartCount} onLogout={handleLogout}>
        <Routes>
          <Route
            path="/"
            element={
              <Navigate
                to={user?.role === "admin" ? "/admin/dashboard" : "/books"}
                replace
              />
            }
          />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/signup" element={<Signup onLogin={handleLogin} />} />
          <Route path="/books" element={<Books onAddToCart={handleAddToCart} />} />
          <Route
            path="/cart"
            element={
              <Cart
                user={user}
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
              />
            }
          />
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute user={user}>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute user={user} requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/books"
            element={
              <ProtectedRoute user={user} requiredRole="admin">
                <AdminBooks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute user={user} requiredRole="admin">
                <AdminCategories />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute user={user} requiredRole="admin">
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute user={user} requiredRole="admin">
                <AdminOrders />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/books" replace />} />
        </Routes>
      </LayoutShell>
    </BrowserRouter>
  );
}
