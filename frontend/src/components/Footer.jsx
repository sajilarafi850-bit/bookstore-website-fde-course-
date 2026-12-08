import { BookOpen, Mail, MapPin, Truck } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#0D0B0A] border-t border-white/10 text-[#F7F1E8]/70 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Column 1: Brand */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 text-white">
            <BookOpen className="w-5 h-5 text-[#E4572E]" />
            <span className="font-serif text-xl font-normal tracking-wide">
              Bookstore
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#F7F1E8]/60">
            Thoughtfully curated editions across fiction, technology, science,
            and business — delivered right to your door.
          </p>
        </div>

        {/* Column 2: Explore */}
        <div className="space-y-3">
          <h3 className="font-sans text-xs uppercase tracking-[0.2em] text-[#D9A441] font-semibold">
            Explore
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                to="/books"
                className="hover:text-[#E4572E] transition-colors duration-200"
              >
                Browse Books
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="hover:text-[#E4572E] transition-colors duration-200"
              >
                Shopping Cart
              </Link>
            </li>
            <li>
              <Link
                to="/my-orders"
                className="hover:text-[#E4572E] transition-colors duration-200"
              >
                My Orders
              </Link>
            </li>
            <li>
              <Link
                to="/login"
                className="hover:text-[#E4572E] transition-colors duration-200"
              >
                Account Login
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Store Info */}
        <div className="space-y-3">
          <h3 className="font-sans text-xs uppercase tracking-[0.2em] text-[#D9A441] font-semibold">
            Customer Care
          </h3>
          <ul className="space-y-2.5 text-sm text-[#F7F1E8]/65">
            <li className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#E4572E] shrink-0" />
              <span>Cash on Delivery on every order</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#E4572E] shrink-0" />
              <span>Local &amp; nationwide delivery</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#E4572E] shrink-0" />
              <span>support@bookstore.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-[#F7F1E8]/40">
        &copy; {new Date().getFullYear()} Bookstore. All rights reserved.
      </div>
    </footer>
  );
}
