"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/db/schema";
import { formatPriceINR } from "@/lib/format";

interface LifestyleShowcaseSectionProps {
  featuredProduct: Product | null;
  bannerSrc?: string;
}

export function LifestyleShowcaseSection({
  featuredProduct,
  bannerSrc = "/images/lifestyle/kitchen-lifestyle-banner.jpg",
}: LifestyleShowcaseSectionProps) {
  const productHref = "/#product-showcase";
  const productThumb =
    featuredProduct?.images?.[0]?.url ?? "/images/products/hero-pump-cutout.png";

  return (
    <section
      aria-label="D PRIME Living Space Showcase"
      className="relative overflow-hidden bg-zinc-900"
    >
      <div className="relative min-h-[420px] w-full sm:min-h-[480px] lg:min-h-[520px]">
        <Image
          src={bannerSrc}
          alt="D PRIME Automatic Wireless Water Dispenser Pump in a modern architectural kitchen"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Editorial Contrast Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-black/40"
        />

        <div className="relative z-10 mx-auto flex min-h-[420px] max-w-[1440px] flex-col justify-between px-4 py-10 sm:min-h-[480px] sm:px-6 sm:py-12 lg:min-h-[520px] lg:px-12">
          {/* Top-Left Editorial Title */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md text-white"
          >
            <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-white/75">
              In Your Space
            </p>
            <h2 className="text-3xl font-medium leading-[1.12] tracking-[-0.025em] sm:text-4xl">
              Smart Hydration.
              <br />
              Designed for Modern Living.
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-white/80 sm:text-sm">
              Compact proportions, quiet 5W operation, and clean cable-free
              charging made for kitchens, studies, and workspaces.
            </p>
            <Link
              href={productHref}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              <span>Inspect Details</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </motion.div>

          {/* Bottom-Right Floating Dark Frosted Product Pill Card matching reference */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex justify-end"
          >
            <Link
              href={productHref}
              className="group flex w-full max-w-[340px] items-center gap-4 rounded-2xl border border-white/15 bg-zinc-950/75 p-4 text-white backdrop-blur-xl transition-colors hover:bg-zinc-950/90"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white p-1">
                <Image
                  src={productThumb}
                  alt={featuredProduct?.name ?? "D PRIME Pump"}
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-400">
                  Featured Product
                </p>
                <p className="mt-0.5 truncate text-xs font-medium text-white">
                  {featuredProduct?.name ?? "D PRIME Automatic Water Pump"}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    {formatPriceINR(featuredProduct?.price ?? 599)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-300 group-hover:text-white">
                    View <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
