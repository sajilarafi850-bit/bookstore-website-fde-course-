import { useEffect, useState } from "react";
import { AlertCircle, ClipboardList, MapPin, Package } from "lucide-react";
import { adminGetOrders, adminUpdateOrderStatus } from "../../api";
import { showToast } from "../../components/Toast";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      const data = await adminGetOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleStatusChange(orderId, newStatus) {
    setError("");
    try {
      const updated = await adminUpdateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? updated : order))
      );
      showToast(`Order #${orderId} updated to "${newStatus}".`, "success");
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    }
  }

  function statusBadgeStyle(status) {
    if (status === "delivered") {
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    }
    if (status === "shipped") {
      return "bg-blue-100 text-blue-700 border-blue-200";
    }
    return "bg-amber-100 text-amber-800 border-amber-200";
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#E4572E] font-semibold">
          Fulfillment
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#14110F] mt-1">
          Manage Orders
        </h1>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="h-36 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <ClipboardList className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No orders placed yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#E4572E]" />
                    <span className="font-serif text-xl font-semibold text-[#14110F]">
                      Order #{order.id}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 font-medium">
                    Customer: {order.user_name}{" "}
                    <span className="text-slate-500 font-normal">
                      ({order.user_email})
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-[#E4572E]" />
                    <span>{order.address}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize border ${statusBadgeStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>

                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="px-3 py-1.5 border border-slate-300 rounded-xl bg-white text-sm font-medium text-[#14110F] focus:outline-none focus:border-[#E4572E] cursor-pointer"
                  >
                    <option value="pending">pending</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                  </select>

                  <span className="text-lg font-bold text-[#14110F] whitespace-nowrap">
                    PKR {order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex justify-between items-center py-1 border-b border-slate-100 last:border-0"
                  >
                    <span>
                      <span className="font-medium text-[#14110F]">
                        {item.book_title || `Book #${item.book_id}`}
                      </span>{" "}
                      <span className="text-slate-500">x {item.quantity}</span>
                    </span>
                    <span className="font-semibold text-[#14110F]">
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
