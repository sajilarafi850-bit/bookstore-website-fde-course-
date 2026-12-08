import { useEffect, useRef, useState } from "react";
import { AlertCircle, Image as ImageIcon, Pencil, Trash2, Upload } from "lucide-react";
import {
  adminAddBook,
  adminDeleteBook,
  adminUpdateBook,
  getBooks,
  getCategories,
} from "../../api";
import { resolveBookCover } from "../../components/BookCard";
import Button from "../../components/Button";
import ConfirmModal from "../../components/ConfirmModal";
import { showToast } from "../../components/Toast";

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Form state for adding or editing a book
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [booksData, categoriesData] = await Promise.all([
        getBooks(),
        getCategories(),
      ]);
      setBooks(booksData);
      setCategories(categoriesData);
      if (!categoryId && categoriesData.length > 0) {
        setCategoryId(String(categoriesData[0].id));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setAuthor("");
    setPrice("");
    setStock("");
    setCategoryId(categories.length > 0 ? String(categories[0].id) : "");
    setDescription("");
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function startEdit(book) {
    setEditingId(book.id);
    setTitle(book.title);
    setAuthor(book.author);
    setPrice(String(book.price));
    setStock(String(book.stock));
    setCategoryId(String(book.category_id));
    setDescription(book.description || "");
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("author", author);
      formData.append("price", price);
      formData.append("stock", stock);
      formData.append("category_id", categoryId);
      formData.append("description", description);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      if (editingId) {
        await adminUpdateBook(editingId, formData);
        setNotice("Book updated.");
        showToast("Book updated successfully.", "success");
      } else {
        await adminAddBook(formData);
        setNotice("Book added.");
        showToast("Book added successfully.", "success");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(bookId) {
    setError("");
    setNotice("");
    try {
      await adminDeleteBook(bookId);
      setNotice("Book deleted.");
      showToast("Book deleted.", "success");
      await loadData();
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    }
  }

  const editingBook = editingId ? books.find((b) => b.id === editingId) : null;
  const activePreview = previewUrl || resolveBookCover(editingBook);

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#E4572E] font-semibold">
          Catalog
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#14110F] mt-1">
          Manage Books
        </h1>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && <span className="sr-only">{notice}</span>}

      {/* Two-Column Add / Edit Book Form with Image Preview */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h2 className="font-serif text-2xl font-semibold text-[#14110F]">
            {editingId ? `Edit Book #${editingId}` : "Add New Book"}
          </h2>
          {editingId && (
            <Button variant="secondaryLight" onClick={resetForm}>
              Cancel Edit
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Fields (Two Columns Inside) */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Author
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Price (PKR)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Stock
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Cover Image {editingId && "(optional)"}
              </label>
              <label className="flex items-center gap-2 px-3.5 py-2.5 border border-dashed border-slate-300 rounded-xl text-sm text-slate-600 hover:border-[#E4572E] hover:text-[#E4572E] transition-colors cursor-pointer bg-slate-50/70">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {imageFile ? imageFile.name : "Choose image file..."}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20"
              />
            </div>
          </div>

          {/* Right Column: Live Image Preview */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#F7F1E8]/60 border border-slate-200">
            <span className="text-xs uppercase tracking-[0.15em] font-semibold text-slate-500 mb-3">
              Cover Preview
            </span>
            {activePreview ? (
              <img
                src={activePreview}
                alt="Book cover preview"
                className="w-36 aspect-[2/3] object-cover rounded-xl shadow-md border border-slate-200"
              />
            ) : (
              <div className="w-36 aspect-[2/3] rounded-xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-slate-400 gap-2 p-3 text-center">
                <ImageIcon className="w-7 h-7" />
                <span className="text-xs">No cover selected</span>
              </div>
            )}
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" loading={saving}>
            {saving ? "Saving..." : editingId ? "Update Book" : "Add Book"}
          </Button>
        </div>
      </form>

      {/* Books Table */}
      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#14110F] text-[#F7F1E8] text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4">Cover</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Author</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {books.map((book) => {
                  const imgUrl = resolveBookCover(book);
                  return (
                    <tr
                      key={book.id}
                      className="even:bg-[#F7F1E8]/40 hover:bg-amber-50/60 transition-colors duration-150"
                    >
                      <td className="p-4">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={book.title}
                            className="w-10 h-14 object-cover rounded-lg shadow-xs border border-slate-200"
                          />
                        ) : (
                          <div className="w-10 h-14 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] text-slate-400 border border-slate-200">
                            None
                          </div>
                        )}
                      </td>
                      <td className="p-4 font-semibold text-[#14110F]">
                        {book.title}
                      </td>
                      <td className="p-4 text-slate-600">{book.author}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#3B1E2B]/10 text-[#3B1E2B]">
                          {book.category_name}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-[#14110F] whitespace-nowrap">
                        PKR {book.price.toFixed(2)}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            book.stock === 0
                              ? "bg-red-100 text-red-700"
                              : book.stock <= 5
                              ? "bg-amber-100 text-amber-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {book.stock}
                        </span>
                      </td>
                      <td className="p-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => startEdit(book)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#3B1E2B] bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(book)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Book"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"?`
            : ""
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const id = deleteTarget.id;
          setDeleteTarget(null);
          await handleDelete(id);
        }}
      />
    </div>
  );
}
