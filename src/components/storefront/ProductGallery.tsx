"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { ProductImage } from "@/db/schema";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const safeImages =
    images.length > 0
      ? images
      : [
          {
            url: "/images/products/hero-pump-cutout.png",
            alt: productName,
          },
        ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeImage = safeImages[selectedIndex] ?? safeImages[0];
  const isTransparent = activeImage.url.toLowerCase().endsWith(".png");

  const goTo = useCallback(
    (nextIdx: number) => {
      if (safeImages.length <= 1) return;
      const wrapped = (nextIdx + safeImages.length) % safeImages.length;
      setDirection(nextIdx >= selectedIndex ? 1 : -1);
      setSelectedIndex(wrapped);
    },
    [safeImages.length, selectedIndex]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") goTo(selectedIndex + 1);
      if (e.key === "ArrowLeft") goTo(selectedIndex - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, selectedIndex, goTo]);

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${productName} image slider`}
    >
      {/* Main Slider Viewport */}
      <div
        className="relative aspect-[4/3.6] w-full overflow-hidden rounded-[24px] border border-zinc-200/80 bg-[#F6F6F8] focus-within:ring-2 focus-within:ring-zinc-950"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            goTo(selectedIndex + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            goTo(selectedIndex - 1);
          }
        }}
      >
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={`${activeImage.url}-${selectedIndex}`}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            drag={safeImages.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_e, info) => {
              if (info.offset.x < -50) goTo(selectedIndex + 1);
              else if (info.offset.x > 50) goTo(selectedIndex - 1);
            }}
            onClick={() => setLightboxOpen(true)}
            className="relative h-full w-full cursor-zoom-in"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt || `${productName} slide ${selectedIndex + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 94vw, 48vw"
              className={
                isTransparent ? "object-contain p-6 sm:p-10" : "object-cover"
              }
            />
          </motion.div>
        </AnimatePresence>

        {/* Accessible Prev / Next Slider Buttons */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(selectedIndex - 1)}
              aria-label="Previous product image"
              className="absolute top-1/2 left-4 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white/95 text-zinc-900 shadow-sm backdrop-blur-sm transition-all hover:border-zinc-950 hover:bg-zinc-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goTo(selectedIndex + 1)}
              aria-label="Next product image"
              className="absolute top-1/2 right-4 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white/95 text-zinc-900 shadow-sm backdrop-blur-sm transition-all hover:border-zinc-950 hover:bg-zinc-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Bottom Bar: Slide Dots + Zoom Trigger */}
        <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-3">
          {safeImages.length > 1 ? (
            <div
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/90 px-3 py-1.5 backdrop-blur-sm"
              role="tablist"
              aria-label="Choose product image"
            >
              {safeImages.map((img, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={`${img.url}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`Slide ${idx + 1} of ${safeImages.length}`}
                    onClick={() => goTo(idx)}
                    className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                      isSelected
                        ? "w-6 bg-zinc-950"
                        : "w-2 bg-zinc-300 hover:bg-zinc-500"
                    }`}
                  />
                );
              })}
            </div>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open full-screen image zoom"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-zinc-900 shadow-xs backdrop-blur-sm transition-colors hover:border-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zoom</span>
          </button>
        </div>
      </div>

      {/* Fullscreen Lightbox Zoom Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} full-screen viewer`}
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen viewer"
              className="absolute top-5 right-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="h-5 w-5" />
            </button>

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(selectedIndex - 1);
                  }}
                  aria-label="Previous image"
                  className="absolute left-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(selectedIndex + 1);
                  }}
                  aria-label="Next image"
                  className="absolute right-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative h-[80vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white p-4"
            >
              <Image
                src={activeImage.url}
                alt={activeImage.alt || productName}
                fill
                sizes="90vw"
                className="object-contain p-4"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
