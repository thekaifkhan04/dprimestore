"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Category } from "@/db/schema";
import type { ProductWithCategory } from "@/lib/data";
import { ProductCard } from "./ProductCard";

interface ShopCatalogueClientProps {
  initialProducts: ProductWithCategory[];
  categories: Category[];
  initialQuery?: string;
  initialCategory?: string;
}

export function ShopCatalogueClient({
  initialProducts,
  categories,
  initialQuery = "",
  initialCategory = "all",
}: ShopCatalogueClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" ||
        product.categorySlug === selectedCategory ||
        String(product.categoryId) === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        product.name.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        (product.categoryName ?? "").toLowerCase().includes(q)
      );
    });
  }, [initialProducts, query, selectedCategory]);

  return (
    <div className="space-y-5">
      {/* Compact Search & Category Bar */}
      <div className="flex flex-col gap-3 border-y border-zinc-200/80 py-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Product categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "bg-zinc-950 text-white"
                : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950"
            }`}
          >
            All ({initialProducts.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat.slug
                  ? "bg-zinc-950 text-white"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            aria-label="Search D PRIME products"
            className="w-full rounded-full border border-zinc-200 bg-[#FAFAFB] py-2 pr-8 pl-9 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-zinc-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Tight Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-[#FAFAFB] px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-950">
            No matching products found
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="mt-4 rounded-full bg-zinc-950 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-white"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
