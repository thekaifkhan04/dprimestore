"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Category } from "@/db/schema";
import { slugify } from "@/lib/format";

interface CategoriesManagerClientProps {
  initialCategories: Category[];
}

export function CategoriesManagerClient({
  initialCategories,
}: CategoriesManagerClientProps) {
  const [items, setItems] = useState<Category[]>(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description }),
      });
      const data = (await res.json()) as { category?: Category; error?: string };
      if (!res.ok || !data.category) {
        setError(data.error ?? "Failed to create category.");
        return;
      }
      setItems((prev) => [...prev, data.category!]);
      setName("");
      setSlug("");
      setDescription("");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError("");
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Failed to delete category.");
      return;
    }
    setItems((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
          Taxonomy
        </p>
        <h1 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-zinc-950">
          Product Categories
        </h1>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-900">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6 md:grid-cols-4"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSlug(slugify(e.target.value));
          }}
          placeholder="Category name"
          className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs focus:border-zinc-950 focus:outline-none"
        />
        <input
          type="text"
          required
          value={slug}
          onChange={(e) => setSlug(slugify(e.target.value))}
          placeholder="category-slug"
          className="rounded-xl border border-zinc-200 px-3.5 py-2.5 font-mono text-xs focus:border-zinc-950 focus:outline-none"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          className="rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs focus:border-zinc-950 focus:outline-none"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{saving ? "Adding..." : "Add Category"}</span>
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-100 bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-6 py-3.5 font-medium">Name</th>
              <th className="px-6 py-3.5 font-medium">Slug</th>
              <th className="px-6 py-3.5 font-medium">Description</th>
              <th className="px-6 py-3.5 text-right font-medium">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {items.map((cat) => (
              <tr key={cat.id}>
                <td className="px-6 py-4 font-medium text-zinc-950">{cat.name}</td>
                <td className="px-6 py-4 font-mono text-zinc-500">{cat.slug}</td>
                <td className="px-6 py-4 text-zinc-600">
                  {cat.description || "—"}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
