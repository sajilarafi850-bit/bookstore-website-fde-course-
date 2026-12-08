import { useEffect, useState } from "react";
import { AlertCircle, Search, SearchX } from "lucide-react";
import { getBooks, getCategories } from "../api";
import BookCard, { resolveBookCover } from "../components/BookCard";
import Button from "../components/Button";

export default function Books({ onAddToCart }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    getBooks(search, categoryId)
      .then(setBooks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, categoryId]);

  function handleAdd(book) {
    onAddToCart(book);
    setNotice(`Added "${book.title}" to cart.`);
    setTimeout(() => setNotice(""), 2000);
  }

  function scrollToGrid() {
    document.getElementById("books-grid")?.scrollIntoView({ behavior: "smooth" });
  }

  const featuredBook = books[0] || null;
  const featuredCover = resolveBookCover(featuredBook);

  return (
    <div>
      {/* Full-Bleed Dark Editorial Hero (~70vh) */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden pt-20 pb-14 bg-[#14110F]">
        {/* Background photo from public/covers/book for background.jpg */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60 scale-105"
          style={{
            backgroundImage: `url('${encodeURI("/covers/book for background.jpg")}')`,
          }}
        />
        {/* Wine + Burnt Orange + Teal atmospheric glow overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 30%, rgba(59, 30, 43, 0.58), transparent 55%), radial-gradient(circle at 75% 35%, rgba(228, 87, 46, 0.25), transparent 50%), radial-gradient(circle at 80% 80%, rgba(20, 110, 115, 0.25), transparent 50%), linear-gradient(180deg, rgba(20,17,15,0.35) 0%, rgba(20,17,15,0.6) 75%, #14110F 100%)",
          }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 w-full grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="md:col-span-7 space-y-6">
            <h1 className="font-serif font-normal text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.08] tracking-tight">
              Find Your Next <br /> Great Read
            </h1>

            {/* Small line divider with center dot */}
            <div className="flex items-center gap-2">
              <span className="w-8 h-px bg-white/35" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#E4572E]" />
              <span className="w-8 h-px bg-white/35" />
            </div>

            <p className="text-[#F7F1E8]/80 text-base sm:text-lg max-w-md leading-relaxed">
              Handpicked stories and essential guides delivered right to your
              doorstep with Cash on Delivery.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={scrollToGrid}
                className="px-7 py-3.5 rounded-xl bg-white text-[#14110F] text-sm font-semibold shadow-lg hover:bg-[#F7F1E8] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                Browse Books
              </button>
            </div>
          </div>

          {/* Right Tilted 3D Book Mockup */}
          <div className="md:col-span-5 flex justify-center md:justify-end">
            <div className="relative group">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#E4572E]/25 via-[#D9A441]/15 to-teal-500/20 blur-2xl opacity-80" />
              <div className="relative w-52 sm:w-64 aspect-[2/3] rounded-r-2xl rounded-l-md overflow-hidden border border-white/15 bg-[#231C18] shadow-[24px_28px_50px_rgba(0,0,0,0.8)] rotate-6 group-hover:rotate-2 group-hover:-translate-y-1 transition-all duration-200">
                {/* Book spine shadow on left edge */}
                <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/55 to-transparent z-10" />
                {featuredCover ? (
                  <img
                    src={featuredCover}
                    alt={featuredBook?.title || "Featured book"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#3B1E2B] via-[#E4572E]/60 to-[#14110F] p-6 flex flex-col justify-between">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9A441]">
                      Featured Pick
                    </span>
                    <div>
                      <p className="font-serif text-2xl text-white leading-snug">
                        {featuredBook?.title || "The Midnight Library"}
                      </p>
                      <p className="text-xs text-[#F7F1E8]/70 mt-1">
                        {featuredBook?.author || "Matt Haig"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section
        id="books-grid"
        className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-6 space-y-8"
      >
        {/* Search Bar + Category Chips */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-white/10">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#F7F1E8]/45 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or author..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#1E1A17] border border-white/10 text-sm text-[#F7F1E8] placeholder:text-[#F7F1E8]/40 focus:outline-none focus:border-[#E4572E] transition-colors duration-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoryId("")}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-semibold transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                categoryId === ""
                  ? "bg-[#E4572E] text-white shadow-sm"
                  : "bg-[#1E1A17] text-[#F7F1E8]/75 border border-white/10 hover:border-[#D9A441]/60 hover:text-white"
              }`}
            >
              All
            </button>

            {categories.map((cat) => {
              const active = String(categoryId) === String(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(String(cat.id))}
                  className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-semibold transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                    active
                      ? "bg-[#E4572E] text-white shadow-sm"
                      : "bg-[#1E1A17] text-[#F7F1E8]/75 border border-white/10 hover:border-[#D9A441]/60 hover:text-white"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {notice && <span className="sr-only">{notice}</span>}

        {error && (
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading Skeleton Cards */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="space-y-4 animate-pulse">
                <div className="aspect-[2/3] w-full rounded-2xl bg-[#1E1A17] border border-white/10" />
                <div className="space-y-2">
                  <div className="h-3 w-16 rounded bg-white/10" />
                  <div className="h-5 w-3/4 rounded bg-white/10" />
                  <div className="h-3 w-1/2 rounded bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl bg-[#1E1A17] border border-white/10 p-12 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/5 text-[#D9A441] flex items-center justify-center">
              <SearchX className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl text-white">No books found</h2>
            <p className="text-sm text-[#F7F1E8]/60 mt-2 mb-6">
              Try a different search keyword or switch back to all categories.
            </p>
            {(search || categoryId) && (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setCategoryId("");
                }}
              >
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          /* 2 / 3 / 4 Column Grid */
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {books.map((book) => (
              <BookCard key={book.id} book={book} onAdd={handleAdd} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
