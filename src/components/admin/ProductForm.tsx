"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ExternalLink,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  Category,
  Product,
  ProductAvailability,
  ProductFaq,
  ProductImage,
  ProductSpecification,
} from "@/db/schema";
import { isValidFlipkartUrl, slugify } from "@/lib/format";
import { ImagePromptHelper } from "./ImagePromptHelper";

interface ProductFormProps {
  categories: Category[];
  initialProduct?: Product;
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugLocked, setSlugLocked] = useState(Boolean(initialProduct));
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription ?? ""
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );
  const [price, setPrice] = useState(String(initialProduct?.price ?? 599));
  const [categoryId, setCategoryId] = useState(
    String(initialProduct?.categoryId ?? categories[0]?.id ?? "")
  );
  const [flipkartUrl, setFlipkartUrl] = useState(
    initialProduct?.flipkartUrl ?? ""
  );
  const [availability, setAvailability] = useState<ProductAvailability>(
    initialProduct?.availability ?? "IN_STOCK"
  );
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.isFeatured ?? false
  );

  const [images, setImages] = useState<ProductImage[]>(
    initialProduct?.images ?? []
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);

  const [keyFeatures, setKeyFeatures] = useState<string[]>(
    initialProduct?.keyFeatures ?? [""]
  );
  const [specifications, setSpecifications] = useState<ProductSpecification[]>(
    initialProduct?.specifications ?? [{ label: "", value: "" }]
  );
  const [faqs, setFaqs] = useState<ProductFaq[]>(initialProduct?.faqs ?? []);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugLocked) {
      setSlug(slugify(val));
    }
  };

  const handleMultiFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setUploadingImages(true);
    setError("");
    try {
      const uploadedList: ProductImage[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = (await res.json()) as {
          url?: string;
          publicId?: string;
          error?: string;
        };
        if (!res.ok || !data.url) {
          throw new Error(data.error ?? "Failed to upload one of the images.");
        }
        uploadedList.push({
          url: data.url,
          alt: name || file.name.replace(/\.[^.]+$/, ""),
          publicId: data.publicId,
        });
      }
      setImages((prev) => [...prev, ...uploadedList]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name,
      slug,
      shortDescription,
      description,
      price: Number(price),
      categoryId: Number(categoryId),
      flipkartUrl: flipkartUrl.trim(),
      availability,
      isActive,
      isFeatured,
      images,
      keyFeatures: keyFeatures.map((k) => k.trim()).filter(Boolean),
      specifications: specifications.filter(
        (s) => s.label.trim() && s.value.trim()
      ),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct!.id}`
        : "/api/admin/products";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save product.");
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  const flipkartValid = flipkartUrl.trim() === "" || isValidFlipkartUrl(flipkartUrl);

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Products</span>
          </Link>
          <h1 className="text-2xl font-medium tracking-[-0.025em] text-zinc-950">
            {isEditing ? `Edit: ${initialProduct!.name}` : "Add New Product"}
          </h1>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-zinc-950 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Product"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs font-medium text-red-900"
        >
          {error}
        </div>
      )}

      {/* Core Information */}
      <div className="grid grid-cols-1 gap-6 rounded-2xl border border-zinc-200/80 bg-white p-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Product Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              URL Slug
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugLocked(true);
                setSlug(slugify(e.target.value));
              }}
              className="w-full rounded-xl border border-zinc-200 px-4 py-2.5 font-mono text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Price (INR ₹)
              </label>
              <input
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Availability
              </label>
              <select
                value={availability}
                onChange={(e) =>
                  setAvailability(e.target.value as ProductAvailability)
                }
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
              >
                <option value="IN_STOCK">In Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
                <option value="COMING_SOON">Coming Soon</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Category
            </label>
            <select
              value={categoryId}
              required
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-800">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded accent-zinc-950"
              />
              <span>Active (visible on storefront)</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-800">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded accent-zinc-950"
              />
              <span>Featured on Homepage</span>
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Short Description
            </label>
            <textarea
              rows={3}
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Full Product Description
            </label>
            <textarea
              rows={6}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-4 py-2.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-700">
                Flipkart Product URL
              </label>
              {flipkartUrl && isValidFlipkartUrl(flipkartUrl) && (
                <a
                  href={flipkartUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-900 underline"
                >
                  <span>Test Link</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            <input
              type="url"
              value={flipkartUrl}
              onChange={(e) => setFlipkartUrl(e.target.value)}
              placeholder="https://www.flipkart.com/..."
              className={`w-full rounded-xl border px-4 py-2.5 text-xs text-zinc-950 focus:outline-none ${
                flipkartValid
                  ? "border-zinc-200 focus:border-zinc-950"
                  : "border-red-400 bg-red-50/40"
              }`}
            />
            <p className="mt-1 text-[11px] text-zinc-500">
              Must be a valid <code>https://flipkart.com</code> link. Leave empty
              to disable the Flipkart buy button.
            </p>
          </div>
        </div>
      </div>

      {/* AI Image Generation Prompts (Copy & Paste) */}
      <ImagePromptHelper
        productName={name || "D PRIME Product"}
        collapsible
        defaultOpen={false}
      />

      {/* Multi-Image Gallery */}
      <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">
              Product Images
            </h2>
            <p className="text-xs text-zinc-500">
              First image is used as the primary card and hero visual.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {uploadingImages ? "Uploading..." : "Upload Images"}
            </span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleMultiFileUpload}
              disabled={uploadingImages}
              className="sr-only"
            />
          </label>
        </div>

        {/* Add image by URL */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="Or paste an image URL (/images/... or https://...)"
            className="flex-1 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (!newImageUrl.trim()) return;
              setImages((prev) => [
                ...prev,
                { url: newImageUrl.trim(), alt: name || "D PRIME Product" },
              ]);
              setNewImageUrl("");
            }}
            className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-900 hover:border-zinc-950"
          >
            Add URL
          </button>
        </div>

        {images.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 p-6 text-center text-xs text-zinc-500">
            No product images added yet. Upload at least 1 image.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-50 p-1">
                  <Image
                    src={img.url}
                    alt={img.alt || `Product ${idx + 1}`}
                    fill
                    sizes="64px"
                    className="object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate font-mono text-[10px] text-zinc-400">
                    #{idx + 1} · {img.url}
                  </p>
                  <input
                    type="text"
                    value={img.alt}
                    onChange={(e) =>
                      setImages((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, alt: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Alt text"
                    className="w-full rounded-lg border border-zinc-200 px-2.5 py-1 text-xs"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => moveImage(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move image up"
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(idx, 1)}
                    disabled={idx === images.length - 1}
                    aria-label="Move image down"
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove image"
                    className="rounded p-1 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Key Features & Specifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Key Features */}
        <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-950">
              Key Features
            </h2>
            <button
              type="button"
              onClick={() => setKeyFeatures((prev) => [...prev, ""])}
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium hover:border-zinc-950"
            >
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>

          <div className="space-y-2.5">
            {keyFeatures.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={feat}
                  onChange={(e) =>
                    setKeyFeatures((prev) =>
                      prev.map((item, i) => (i === idx ? e.target.value : item))
                    )
                  }
                  placeholder="e.g. One-touch LED power button"
                  className="flex-1 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setKeyFeatures((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Delete feature"
                  className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Specifications */}
        <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-950">
              Technical Specifications
            </h2>
            <button
              type="button"
              onClick={() =>
                setSpecifications((prev) => [...prev, { label: "", value: "" }])
              }
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium hover:border-zinc-950"
            >
              <Plus className="h-3 w-3" /> Add Row
            </button>
          </div>

          <div className="space-y-2.5">
            {specifications.map((spec, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={spec.label}
                  onChange={(e) =>
                    setSpecifications((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Label (e.g. Battery)"
                  className="w-2/5 rounded-xl border border-zinc-200 px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) =>
                    setSpecifications((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, value: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Value (e.g. 800mAh)"
                  className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSpecifications((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label="Delete specification"
                  className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQs Builder */}
      <div className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-950">
            Frequently Asked Questions
          </h2>
          <button
            type="button"
            onClick={() =>
              setFaqs((prev) => [...prev, { question: "", answer: "" }])
            }
            className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium hover:border-zinc-950"
          >
            <Plus className="h-3 w-3" /> Add FAQ
          </button>
        </div>

        {faqs.length === 0 ? (
          <p className="text-xs text-zinc-500">No FAQs added yet.</p>
        ) : (
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-zinc-200 p-4"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, question: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder="Question"
                    className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFaqs((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Delete FAQ"
                    className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    setFaqs((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, answer: e.target.value } : item
                      )
                    )
                  }
                  placeholder="Answer"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}
