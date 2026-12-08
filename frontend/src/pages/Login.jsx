import { useState } from "react";
import { AlertCircle, BookOpen, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { adminLogin, login } from "../api";
import Button from "../components/Button";
import { showToast } from "../components/Toast";

export default function Login({ onLogin }) {
  const [tab, setTab] = useState("user"); // "user" or "admin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data =
        tab === "admin"
          ? await adminLogin(email, password)
          : await login(email, password);

      onLogin(data);

      // Redirect based on the user's role
      if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/books");
      }
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto my-4 rounded-2xl overflow-hidden shadow-2xl border border-white/15 grid grid-cols-1 md:grid-cols-2">
      {/* Left Side: Book Background Panel + Serif Quote */}
      <div className="relative min-h-[260px] md:min-h-[520px] flex flex-col justify-between p-8 text-white overflow-hidden bg-[#2B191E]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-75"
          style={{
            backgroundImage: `url('${encodeURI("/covers/book for background.jpg")}')`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, rgba(59, 30, 43, 0.55) 0%, rgba(20, 17, 15, 0.72) 100%)",
          }}
        />

        <div className="relative z-10 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#E4572E]" />
          <span className="font-serif text-lg tracking-wide">Bookstore</span>
        </div>

        <div className="relative z-10 space-y-4 my-6">
          <div className="w-10 h-0.5 bg-[#D9A441]" />
          <blockquote className="font-serif italic text-2xl sm:text-3xl leading-snug text-white drop-shadow-xs">
            &ldquo;A room without books is like a body without a soul.&rdquo;
          </blockquote>
          <p className="text-xs uppercase tracking-[0.2em] text-[#F7F1E8]/80">
            Marcus Tullius Cicero
          </p>
        </div>

        <p className="relative z-10 text-xs text-[#F7F1E8]/75">
          Sign in to track your orders or manage the bookstore catalog.
        </p>
      </div>

      {/* Right Side: Bright Cream/White Form Panel */}
      <div className="bg-[#F7F1E8] text-[#14110F] p-8 sm:p-10 flex flex-col justify-center">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-semibold text-[#14110F]">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Choose your account type to continue.
          </p>
        </div>

        {/* Smooth User / Admin Tab Switch */}
        <div className="grid grid-cols-2 gap-1.5 mb-6 bg-white/80 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setTab("user");
              setError("");
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              tab === "user"
                ? "bg-[#E4572E] text-white shadow-xs"
                : "text-slate-600 hover:text-[#14110F]"
            }`}
          >
            User
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("admin");
              setError("");
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              tab === "admin"
                ? "bg-[#3B1E2B] text-white shadow-xs"
                : "text-slate-600 hover:text-[#14110F]"
            }`}
          >
            Admin
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#14110F] mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={tab === "admin" ? "admin@bookstore.com" : "you@example.com"}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#14110F] placeholder:text-slate-400 focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20 transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#14110F] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full pl-4 pr-11 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#14110F] placeholder:text-slate-400 focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20 transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#14110F] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" loading={loading} className="w-full mt-2">
            {loading
              ? "Logging in..."
              : tab === "admin"
              ? "Login as Admin"
              : "Login as User"}
          </Button>
        </form>

        {tab === "user" && (
          <p className="mt-6 text-sm text-center text-slate-600">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="text-[#E4572E] hover:underline font-semibold"
            >
              Sign Up
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
