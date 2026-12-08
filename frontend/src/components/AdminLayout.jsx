import { useState } from "react";
import {
  BookOpen,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

const ADMIN_LINKS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/books", label: "Books", icon: Library },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
];

export default function AdminLayout({ user, onLogout, children }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    setMobileOpen(false);
    onLogout();
    navigate("/login");
  }

  function linkClass({ isActive }) {
    return `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-[#E4572E] text-white shadow-sm"
        : "text-[#F7F1E8]/75 hover:bg-white/10 hover:text-white"
    }`;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F1E8] text-[#14110F]">
      {/* Desktop Dark Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:sticky md:top-0 md:h-screen bg-[#14110F] text-[#F7F1E8] border-r border-black/10 shrink-0">
        <div className="px-6 py-6 border-b border-white/10">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 text-white">
            <BookOpen className="w-5 h-5 text-[#E4572E]" />
            <span className="font-serif text-xl tracking-wide">Bookstore</span>
          </Link>
          <span className="inline-block mt-2 text-[10px] uppercase tracking-[0.2em] text-[#D9A441] font-semibold">
            Admin Panel
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {user && (
            <div className="px-3 py-2 rounded-xl bg-white/5 text-xs">
              <p className="font-semibold text-white truncate">{user.name}</p>
              <p className="text-[#F7F1E8]/60 truncate">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium border border-white/15 text-[#F7F1E8] hover:border-[#E4572E] hover:text-[#E4572E] transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-[#14110F] text-[#F7F1E8] border-b border-white/10">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link to="/admin/dashboard" className="flex items-center gap-2 text-white">
            <BookOpen className="w-5 h-5 text-[#E4572E]" />
            <span className="font-serif text-lg">Bookstore Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-xl text-[#F7F1E8] hover:bg-white/10 cursor-pointer"
            aria-label="Toggle admin menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="px-4 pb-4 pt-2 space-y-1.5 border-t border-white/10 bg-[#14110F]">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={linkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Cream Content Area */}
      <main className="flex-1 min-w-0 px-4 sm:px-8 py-8">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
