import { useEffect, useState } from "react";
import { AlertCircle, FolderPlus, Trash2 } from "lucide-react";
import { adminAddCategory, adminDeleteCategory, getCategories } from "../../api";
import Button from "../../components/Button";
import ConfirmModal from "../../components/ConfirmModal";
import { showToast } from "../../components/Toast";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function loadCategories() {
    setLoading(true);
    setError("");
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await adminAddCategory(name);
      setName("");
      showToast("Category added.", "success");
      await loadCategories();
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await adminDeleteCategory(id);
      showToast("Category deleted.", "success");
      await loadCategories();
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <span className="text-xs uppercase tracking-[0.2em] text-[#E4572E] font-semibold">
          Taxonomy
        </span>
        <h1 className="font-serif text-3xl font-semibold text-[#14110F] mt-1">
          Manage Categories
        </h1>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleAdd}
        className="flex flex-col sm:flex-row gap-3 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          required
          className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#E4572E] focus:ring-2 focus:ring-[#E4572E]/20"
        />
        <Button type="submit" loading={saving}>
          <FolderPlus className="w-4 h-4" />
          {saving ? "Adding..." : "Add Category"}
        </Button>
      </form>

      {loading ? (
        <div className="h-48 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#14110F] text-[#F7F1E8] text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Category Name</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="even:bg-[#F7F1E8]/40 hover:bg-amber-50/60 transition-colors duration-150"
                  >
                    <td className="p-4 text-slate-500 font-medium">#{cat.id}</td>
                    <td className="p-4 font-semibold text-[#14110F]">{cat.name}</td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget
            ? `Are you sure you want to delete the "${deleteTarget.name}" category?`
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
