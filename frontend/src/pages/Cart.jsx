import { useState } from "react";
import { AlertCircle, MapPin, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { placeOrder } from "../api";
import { resolveBookCover } from "../components/BookCard";
import Button from "../components/Button";
import { showToast } from "../components/Toast";

export default function Cart({ user, cart, onUpdateQuantity, onRemoveItem, onClearCart }) {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function handleCheckout(e) {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const items = cart.map((item) => ({
        book_id: item.id,
        quantity: item.quantity,
      }));
      await placeOrder(address, items);
      onClearCart();
      showToast("Order placed successfully!", "success");
      navigate("/my-orders");
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#D9A441] font-semibold">
          Checkout
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-white mt-1">
          Your Shopping Cart
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-2xl bg-[#1E1A17] border border-white/10 p-12 text-center shadow-lg">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 text-[#E4572E] flex items-center justify-center">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl text-white">Your cart is empty</h2>
          <p className="text-sm text-[#F7F1E8]/65 mt-2 mb-6 max-w-sm mx-auto">
            Looks like you haven&apos;t added any books yet. Explore our collection to get started.
          </p>
          <Link to="/books">
            <Button>Browse Books</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Cart Items */}
          <div className="lg:col-span-7 space-y-4">
            {cart.map((item) => {
              const cover = resolveBookCover(item);
              return (
                <div
                  key={item.id}
                  className="bg-[#1E1A17] border border-white/10 rounded-2xl p-4 sm:p-5 shadow-md flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 transition-all duration-200 hover:border-white/20"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {cover ? (
                      <img
                        src={cover}
                        alt={item.title}
                        className="w-14 h-20 object-cover rounded-xl border border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-20 rounded-xl bg-gradient-to-br from-[#3B1E2B] to-[#14110F] border border-white/10 flex items-center justify-center font-serif text-lg text-[#D9A441] shrink-0">
                        {(item.title || "B").charAt(0)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h2 className="font-serif text-lg text-white truncate">
                        {item.title}
                      </h2>
                      <p className="text-xs text-[#F7F1E8]/60 mt-0.5">
                        PKR {item.price.toFixed(2)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto">
                    <div className="inline-flex items-center rounded-xl bg-[#14110F] border border-white/15 p-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#F7F1E8]/80 hover:bg-white/10 hover:text-white transition-colors duration-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#F7F1E8]/80 hover:bg-white/10 hover:text-white transition-colors duration-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="w-24 text-right font-bold text-[#F7F1E8]">
                      PKR {(item.price * item.quantity).toFixed(2)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-2 rounded-xl text-[#F7F1E8]/50 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky Order Summary & Checkout */}
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-5 lg:sticky lg:top-24 bg-[#1E1A17] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5"
          >
            <h2 className="font-serif text-2xl text-white">Order Summary</h2>

            <div className="space-y-2.5 text-sm border-y border-white/10 py-4">
              <div className="flex justify-between text-[#F7F1E8]/70">
                <span>Items ({cart.reduce((sum, i) => sum + i.quantity, 0)})</span>
                <span>PKR {total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#F7F1E8]/70">
                <span>Delivery</span>
                <span className="text-emerald-400 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                <span>Estimated Total</span>
                <span className="text-[#D9A441]">PKR {total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#14110F] border border-white/10 text-xs text-[#F7F1E8]/75">
              <Truck className="w-4 h-4 text-[#E4572E] shrink-0 mt-0.5" />
              <span>
                Payment method: <strong className="text-white">Cash on Delivery</strong>.
                Final total is verified by the server.
              </span>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] font-semibold text-[#F7F1E8]/80 mb-2">
                <MapPin className="w-3.5 h-3.5 text-[#E4572E]" />
                Delivery Address
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, City, Postal Code"
                required
                className="w-full px-4 py-3 rounded-xl bg-[#14110F] border border-white/15 text-sm text-[#F7F1E8] placeholder:text-[#F7F1E8]/35 focus:outline-none focus:border-[#E4572E] transition-colors duration-200"
              />
            </div>

            {!user ? (
              <Link to="/login" className="block">
                <Button className="w-full">Login to Place Order</Button>
              </Link>
            ) : (
              <Button type="submit" loading={loading} className="w-full">
                {loading ? "Placing Order..." : "Place Order (Cash on Delivery)"}
              </Button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
