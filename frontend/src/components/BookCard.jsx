import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { getImageUrl } from "../api";

// Local cover images placed in frontend/public/covers/
const LOCAL_COVERS = {
  "a brief history of time": "/covers/a breif history of time.jpg",
  "atomic habits": "/covers/atomic habits.jpg",
  "clean code": "/covers/clean code.jpg",
  "cosmos": "/covers/cosmos.jpg",
  "python crash course": "/covers/python crash course.jpg",
  "the alchemist": "/covers/the alchemist.jpg",
  "the midnight library": "/covers/the midnight library.jpg",
  "zero to one": "/covers/zero to one.png",
};

const JACKET_GRADIENTS = [
  "from-[#3B1E2B] via-[#5A2638] to-[#1D1816]",
  "from-[#2B201A] via-[#7A3520] to-[#14110F]",
  "from-[#1B2B2D] via-[#284246] to-[#14110F]",
  "from-[#35261A] via-[#6D4D20] to-[#14110F]",
];

export function resolveBookCover(book) {
  if (!book) return null;
  const uploaded = getImageUrl(book.image);
  if (uploaded) return uploaded;

  const key = (book.title || "").trim().toLowerCase();
  const localPath = LOCAL_COVERS[key];
  return localPath ? encodeURI(localPath) : null;
}

export default function BookCard({ book, onAdd }) {
  const [added, setAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const coverUrl = !imgFailed ? resolveBookCover(book) : null;
  const gradient = JACKET_GRADIENTS[(book.id || 0) % JACKET_GRADIENTS.length];
  const isSoldOut = book.stock === 0;
  const isLowStock = book.stock > 0 && book.stock <= 5;

  function handleAddClick() {
    if (isSoldOut) return;
    onAdd(book);
    setAdded(true);
    setTimeout(() => setAdded(false), 1000);
  }

  return (
    <div className="group flex flex-col">
      {/* Tall 2:3 Book Cover with 3D Lift & Tilt on Hover */}
      <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-[#1D1916] border border-white/10 shadow-[0_18px_35px_-12px_rgba(0,0,0,0.85)] transition-all duration-200 group-hover:-translate-y-2 group-hover:-rotate-1 group-hover:shadow-[0_26px_45px_-12px_rgba(0,0,0,0.95)]">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={book.title}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${gradient} p-5 flex flex-col justify-between relative`}
          >
            {/* Subtle book spine groove */}
            <div className="absolute inset-y-0 left-3 w-px bg-white/15" />
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9A441] pl-3">
              {book.category_name || "Edition"}
            </span>
            <div className="pl-3 space-y-2">
              <h3 className="font-serif text-xl sm:text-2xl font-normal text-white leading-snug">
                {book.title}
              </h3>
              <p className="text-xs text-[#F7F1E8]/70">{book.author}</p>
            </div>
            <div className="pl-3 h-0.5 w-10 bg-[#E4572E]" />
          </div>
        )}

        {/* Subtle bottom vignette */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent" />

        {/* Stock Badges */}
        {isSoldOut ? (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-zinc-800/90 text-zinc-300 border border-white/15 backdrop-blur-xs">
            Sold out
          </span>
        ) : isLowStock ? (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-400 text-[#14110F] shadow-sm">
            Only {book.stock} left
          </span>
        ) : null}
      </div>

      {/* Book Info & Round Add Button */}
      <div className="pt-4 flex flex-col flex-1">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#D9A441] font-medium mb-1">
          {book.category_name || "General"}
        </span>

        <h2 className="font-serif text-lg font-medium text-white leading-snug line-clamp-1">
          {book.title}
        </h2>
        <p className="text-xs text-[#F7F1E8]/55 mt-0.5 mb-3">{book.author}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <span className="text-base font-bold text-[#F7F1E8]">
            PKR {book.price.toFixed(2)}
          </span>

          <button
            type="button"
            onClick={handleAddClick}
            disabled={isSoldOut}
            aria-label={isSoldOut ? "Sold out" : `Add ${book.title} to cart`}
            className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-all duration-200 cursor-pointer ${isSoldOut
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : added
                ? "bg-emerald-500 text-white scale-105 shadow-md"
                : "bg-[#E4572E] text-white hover:bg-[#cf4922] hover:scale-105 active:scale-95 shadow-sm"
              }`}
          >
            {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

