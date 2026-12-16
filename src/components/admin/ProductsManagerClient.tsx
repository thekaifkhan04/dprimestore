"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { Product } from "@/db/schema";
import {
  formatAvailabilityLabel,
  formatPriceINR,
  isValidFlipkartUrl,
} from "@/lib/format";

export type AdminProductRow = Product & { categoryName: string };

interface ProductsManagerClientProps {
  initialProducts: AdminProductRow[];
}

export function ProductsManagerClient({
  initialProducts,
}: ProductsManagerClientProps) {
  const [items, setItems] = useState<AdminProductRow[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const filtered = items.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q)
    );
  });

  const toggleFlag = async (
    product: AdminProductRow,
    field: "isActive" | "isFeatured"
  ) => {
    setBusyId(product.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: !product[field] }),
      });
      const data = (await res.json()) as { error?: string; product?: Product };
      if (!res.ok || !data.product) {
        setError(data.error ?? "Failed to update product.");
        return;
      }
      setItems((prev) =>
        prev.map((row) =>
          row.id === product.id ? { ...row, ...data.product } : row
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: AdminProductRow) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(product.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to delete product.");
        return;
      }
      setItems((prev) => prev.filter((row) => row.id !== product.id));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Catalogue
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-zinc-950">
            Products ({items.length})
          </h1>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-zinc-800"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Product</span>
        </Link>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products..."
          className="w-full rounded-full border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-xs focus:border-zinc-950 focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-900">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-100 bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-5 py-3.5 font-medium">Product</th>
                <th className="px-5 py-3.5 font-medium">Price</th>
                <th className="px-5 py-3.5 font-medium">Availability</th>
                <th className="px-5 py-3.5 font-medium">Flipkart Link</th>
                <th className="px-5 py-3.5 font-medium">Active</th>
                <th className="px-5 py-3.5 font-medium">Featured</th>
                <th className="px-5 py-3.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((product) => {
                const avail = formatAvailabilityLabel(product.availability);
                const validFk = isValidFlipkartUrl(product.flipkartUrl);
                return (
                  <tr key={product.id} className="hover:bg-zinc-50/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 p-1">
                          <Image
                            src={
                              product.images?.[0]?.url ??
                              "/images/products/hero-pump-cutout.png"
                            }
                            alt={product.name}
                            fill
                            sizes="44px"
                            className="object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate font-medium text-zinc-950">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {product.categoryName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 font-medium text-zinc-950">
                      {formatPriceINR(product.price)}
                    </td>

                    <td className="px-5 py-4 text-zinc-600">{avail.label}</td>

                    <td className="px-5 py-4">
                      {validFk ? (
                        <a
                          href={product.flipkartUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                        >
                          <span>Configured</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-amber-700">Missing / Invalid</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => toggleFlag(product, "isActive")}
                        className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                          product.isActive
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {product.isActive ? "Active" : "Hidden"}
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={busyId === product.id}
                        onClick={() => toggleFlag(product, "isFeatured")}
                        className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                          product.isFeatured
                            ? "bg-zinc-950 text-white"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {product.isFeatured ? "Featured" : "Standard"}
                      </button>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${product.id}`}
                          aria-label={`Edit ${product.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:border-zinc-950"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          className="rounded-lg border border-zinc-200 p-1.5 text-red-600 hover:border-red-300 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-zinc-500"
                  >
                    No products match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
