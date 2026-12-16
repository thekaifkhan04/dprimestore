"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { FeaturedCard, Product, SiteSettings } from "@/db/schema";
import { ImageUploaderField } from "./ImageUploaderField";

interface HomepageEditorClientProps {
  initialSettings: SiteSettings;
  initialCards: FeaturedCard[];
  products: Product[];
}

export function HomepageEditorClient({
  initialSettings,
  initialCards,
  products,
}: HomepageEditorClientProps) {
  const [heroEyebrow, setHeroEyebrow] = useState(initialSettings.heroEyebrow);
  const [heroTitle, setHeroTitle] = useState(initialSettings.heroTitle);
  const [heroDescription, setHeroDescription] = useState(
    initialSettings.heroDescription
  );
  const [heroImage, setHeroImage] = useState(initialSettings.heroImage);

  const normalizedCards = [0, 1, 2].map((idx) => {
    const existing = initialCards[idx];
    return (
      existing ?? {
        id: 0,
        badge:
          idx === 0
            ? "Product Highlights"
            : idx === 1
            ? "Smart Living"
            : "Latest Updates",
        title: `Featured Card ${idx + 1}`,
        description: "Describe this highlight card.",
        image: "/images/cards/card-highlights.jpg",
        link: "/articles",
        promotedProductId: null,
        displayOrder: idx + 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    );
  });

  const [cards, setCards] = useState(normalizedCards);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const updateCard = (
    idx: number,
    patch: Partial<(typeof normalizedCards)[number]>
  ) => {
    setCards((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...patch } : c))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroEyebrow,
          heroTitle,
          heroDescription,
          heroImage,
          cards: cards.map((c) => ({
            id: c.id > 0 ? c.id : undefined,
            badge: c.badge,
            title: c.title,
            description: c.description,
            image: c.image,
            link: c.link,
            promotedProductId: c.promotedProductId ?? null,
            displayOrder: c.displayOrder,
            isActive: c.isActive,
          })),
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({
          type: "err",
          text: data.error ?? "Failed to update homepage content.",
        });
        return;
      }

      setStatus({
        type: "ok",
        text: "Homepage hero and featured cards updated successfully.",
      });
    } catch {
      setStatus({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Storefront Content
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-zinc-950">
            Homepage Hero &amp; 3 Swipeable Cards
          </h1>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-zinc-950 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Publish Homepage Changes"}
        </button>
      </div>

      {status && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-medium ${
            status.type === "ok"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {status.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}

      {/* Hero Section Editor */}
      <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white p-6">
        <h2 className="text-sm font-semibold text-zinc-950">Hero Section</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Hero Eyebrow
            </label>
            <input
              type="text"
              required
              value={heroEyebrow}
              onChange={(e) => setHeroEyebrow(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Hero Headline
            </label>
            <input
              type="text"
              required
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700">
            Hero Description
          </label>
          <textarea
            rows={2}
            required
            value={heroDescription}
            onChange={(e) => setHeroDescription(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
          />
        </div>

        <ImageUploaderField
          label="Hero Studio Image"
          value={heroImage}
          onChange={setHeroImage}
          hint="Transparent PNG or studio-white product cutout recommended."
        />
      </div>

      {/* 3 Swipeable Cards Editor */}
      <div className="space-y-5">
        <h2 className="text-sm font-semibold text-zinc-950">
          Three Swipeable Featured Cards
        </h2>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {cards.map((card, idx) => (
            <div
              key={idx}
              className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <span className="font-mono text-xs font-semibold text-zinc-950">
                  Card 0{idx + 1}
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
                  <input
                    type="checkbox"
                    checked={card.isActive}
                    onChange={(e) =>
                      updateCard(idx, { isActive: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-zinc-950"
                  />
                  <span>Active</span>
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Badge Label
                </label>
                <input
                  type="text"
                  value={card.badge}
                  onChange={(e) => updateCard(idx, { badge: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Card Title
                </label>
                <input
                  type="text"
                  required
                  value={card.title}
                  onChange={(e) => updateCard(idx, { title: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={card.description}
                  onChange={(e) =>
                    updateCard(idx, { description: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                />
              </div>

              <ImageUploaderField
                label="Card Image"
                value={card.image}
                onChange={(url) => updateCard(idx, { image: url })}
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Read More Link
                </label>
                <input
                  type="text"
                  required
                  value={card.link}
                  onChange={(e) => updateCard(idx, { link: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 font-mono text-[11px]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Promoted Product
                  </label>
                  <select
                    value={card.promotedProductId ?? ""}
                    onChange={(e) =>
                      updateCard(idx, {
                        promotedProductId: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="">None</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={3}
                    value={card.displayOrder}
                    onChange={(e) =>
                      updateCard(idx, {
                        displayOrder: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
