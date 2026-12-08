import { useEffect, useState } from "react";
import { BookOpen, LogOut, Menu, ShoppingBag, User, X } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

export default function Navbar({ user, cartCount, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHeroPage = location.pathname === "/books";

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function handleLogout() {
    setMenuOpen(false);
    onLogout();
    navigate("/login");
  }

  function navLinkClass({ isActive }) {
    return `text-xs uppercase tracking-[0.18em] font-medium transition-all duration-200 px-2.5 py-1.5 rounded-lg ${
      isActive
        ? "text-[#E4572E]"
        : "text-[#F7F1E8]/80 hover:text-white hover:bg-white/5"
    }`;
  }

  const navPositionClass = isHeroPage ? "fixed top-0 inset-x-0" : "sticky top-0";
  const navBgClass =
    isHeroPage && !scrolled
      ? "bg-transparent border-b border-white/10"
      : "bg-[#14110F]/92 backdrop-blur-md border-b border-white/10 shadow-lg";

  return (
    <nav className={`${navPositionClass} z-40 transition-all duration-200 ${navBgClass}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Thin Serif Brand Logo */}
        <Link
          to={user?.role === "admin" ? "/admin/dashboard" : "/books"}
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity duration-200"
        >
          <BookOpen className="w-5 h-5 text-[#E4572E]" />
          <span className="font-serif text-xl font-normal tracking-wider">
            Bookstore
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-5">
          {user?.role === "admin" ? (
            <>
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/admin/books" className={navLinkClass}>
                Books
              </NavLink>
              <NavLink to="/admin/categories" className={navLinkClass}>
                Categories
              </NavLink>
              <NavLink to="/admin/users" className={navLinkClass}>
                Users
              </NavLink>
              <NavLink to="/admin/orders" className={navLinkClass}>
                Orders
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/books" className={navLinkClass}>
                Books
              </NavLink>
              <NavLink to="/cart" className={navLinkClass}>
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Cart</span>
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold bg-[#E4572E] text-white">
                    {cartCount}
                  </span>
                </span>
              </NavLink>
              {user && (
                <NavLink to="/my-orders" className={navLinkClass}>
                  My Orders
                </NavLink>
              )}
            </>
          )}
        </div>

        {/* Desktop Auth Area */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 pl-4 border-l border-white/15">
              <span className="inline-flex items-center gap-2 text-xs text-[#F7F1E8]/80">
                <User className="w-3.5 h-3.5 text-[#D9A441]" />
                <span className="font-medium text-white">{user.name}</span>
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs uppercase tracking-[0.14em] font-medium border border-white/20 text-[#F7F1E8] hover:border-[#E4572E] hover:text-[#E4572E] transition-all duration-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-xs uppercase tracking-[0.15em] font-medium text-[#F7F1E8]/85 hover:text-white border border-white/20 hover:border-white/50 transition-all duration-200"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl text-xs uppercase tracking-[0.15em] font-semibold bg-[#E4572E] text-white hover:bg-[#cf4922] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Cart & Hamburger */}
        <div className="flex md:hidden items-center gap-2">
          {user?.role !== "admin" && (
            <Link
              to="/cart"
              className="relative p-2 rounded-xl text-[#F7F1E8] hover:bg-white/10 transition-colors duration-200"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full text-[10px] font-bold bg-[#E4572E] text-white flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="p-2 rounded-xl text-[#F7F1E8] hover:bg-white/10 transition-colors duration-200 cursor-pointer"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#14110F]/95 backdrop-blur-md border-t border-white/10 px-4 py-4 space-y-2 shadow-xl">
          {user?.role === "admin" ? (
            <div className="flex flex-col gap-1">
              <NavLink
                to="/admin/dashboard"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/admin/books"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Books
              </NavLink>
              <NavLink
                to="/admin/categories"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Categories
              </NavLink>
              <NavLink
                to="/admin/users"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Users
              </NavLink>
              <NavLink
                to="/admin/orders"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Orders
              </NavLink>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <NavLink
                to="/books"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Books
              </NavLink>
              <NavLink
                to="/cart"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Cart ({cartCount})
              </NavLink>
              {user && (
                <NavLink
                  to="/my-orders"
                  className={navLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  My Orders
                </NavLink>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-white/10">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#F7F1E8]/80 font-medium">
                  {user.name} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs uppercase tracking-wider border border-white/20 text-[#F7F1E8] hover:border-[#E4572E] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="text-center px-3 py-2 rounded-xl text-xs uppercase tracking-wider font-medium border border-white/20 text-[#F7F1E8]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="text-center px-3 py-2 rounded-xl text-xs uppercase tracking-wider font-semibold bg-[#E4572E] text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
