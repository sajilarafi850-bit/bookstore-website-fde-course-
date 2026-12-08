import { useEffect, useState } from "react";
import { AlertCircle, MapPin, Package, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../api";
import Button from "../components/Button";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function statusBadgeColor(status) {
    if (status === "delivered") {
      return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
    }
    if (status === "shipped") {
      return "bg-blue-500/15 text-blue-300 border border-blue-500/30";
    }
    return "bg-amber-500/15 text-amber-300 border border-amber-500/30";
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#D9A441] font-semibold">
          Order History
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-white mt-1">My Orders</h1>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="h-36 rounded-2xl bg-[#1E1A17] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl bg-[#1E1A17] border border-white/10 p-12 text-center shadow-lg">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 text-[#D9A441] flex items-center justify-center">
            <PackageOpen className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl text-white">No orders yet</h2>
          <p className="text-sm text-[#F7F1E8]/65 mt-2 mb-6">
            When you place an order, it will appear here with live delivery status.
          </p>
          <Link to="/books">
            <Button>Browse Books</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-[#1E1A17] p-6 rounded-2xl border border-white/10 shadow-md hover:-translate-y-0.5 hover:border-white/20 transition-all duration-200"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-white">
                    <Package className="w-4 h-4 text-[#E4572E]" />
                    <span className="font-serif text-xl">Order #{order.id}</span>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-[#F7F1E8]/65">
                    <MapPin className="w-3.5 h-3.5 text-[#D9A441]" />
                    <span>{order.address}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusBadgeColor(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-bold text-[#D9A441]">
                    PKR {order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <ul className="mt-4 space-y-2 text-sm text-[#F7F1E8]/85">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex justify-between items-center py-1 border-b border-white/5 last:border-0"
                  >
                    <span>
                      <span className="font-medium text-white">
                        {item.book_title || `Book #${item.book_id}`}
                      </span>
                      <span className="text-[#F7F1E8]/55 ml-2">
                        x {item.quantity}
                      </span>
                    </span>
                    <span className="font-medium text-[#F7F1E8]">
                      PKR {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
