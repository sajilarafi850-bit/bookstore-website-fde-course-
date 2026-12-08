import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  Clock,
  FolderTree,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { adminGetOrders, adminGetUsers, getBooks, getCategories } from "../../api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    books: 0,
    categories: 0,
    users: 0,
    orders: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const [books, categories, users, orders] = await Promise.all([
          getBooks(),
          getCategories(),
          adminGetUsers(),
          adminGetOrders(),
        ]);

        setStats({
          books: books.length,
          categories: categories.length,
          users: users.length,
          orders: orders.length,
          pendingOrders: orders.filter((o) => o.status === "pending").length,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const cards = [
    {
      label: "Total Books",
      value: stats.books,
      link: "/admin/books",
      icon: BookOpen,
      iconBg: "bg-[#3B1E2B]/10 text-[#3B1E2B]",
      valueColor: "text-[#3B1E2B]",
    },
    {
      label: "Categories",
      value: stats.categories,
      link: "/admin/categories",
      icon: FolderTree,
      iconBg: "bg-amber-100 text-amber-700",
      valueColor: "text-amber-700",
    },
    {
      label: "Registered Users",
      value: stats.users,
      link: "/admin/users",
      icon: Users,
      iconBg: "bg-emerald-100 text-emerald-700",
      valueColor: "text-emerald-700",
    },
    {
      label: "Total Orders",
      value: stats.orders,
      link: "/admin/orders",
      icon: ClipboardList,
      iconBg: "bg-blue-100 text-blue-700",
      valueColor: "text-blue-700",
    },
    {
      label: "Pending Orders",
      value: stats.pendingOrders,
      link: "/admin/orders",
      icon: Clock,
      iconBg: "bg-[#E4572E]/15 text-[#E4572E]",
      valueColor: "text-[#E4572E]",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#E4572E] font-semibold">
          Overview
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#14110F] mt-1">
          Admin Dashboard
        </h1>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {[...Array(5)].map((_, idx) => (
            <div
              key={idx}
              className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.link}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </span>
                  <span className={`p-2 rounded-xl ${card.iconBg}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <p className={`text-3xl font-bold ${card.valueColor}`}>
                  {card.value}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
