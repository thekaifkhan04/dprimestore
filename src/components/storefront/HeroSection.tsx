"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, BatteryCharging, Droplets, ShieldCheck } from "lucide-react";
import type { Product, SiteSettings } from "@/db/schema";
import {
  formatAvailabilityLabel,
  formatPriceINR,
  isValidFlipkartUrl,
} from "@/lib/format";

interface HeroSectionProps {
  settings: SiteSettings;
  featuredProduct: Product | null;
}

const HERO_CAPABILITIES = [
  {
    icon: Droplets,
    title: "One-Touch",
    subtitle: "LED Flow",
  },
  {
    icon: BatteryCharging,
    title: "USB Type-C",
    subtitle: "800mAh Cell",
  },
  {
    icon: ShieldCheck,
    title: "304 Steel",
    subtitle: "Food-Grade",
  },
];

export function HeroSection({ settings, featuredProduct }: HeroSectionProps) {
  const heroSrc =
    !settings.heroImage || settings.heroImage === "/images/products/hero-pump-studio.jpg"
      ? "/images/products/hero-pump-cutout.png"
      : settings.heroImage;
  const productHref = "#product-showcase";
  const productPrice = featuredProduct?.price ?? 599;
  const availability = formatAvailabilityLabel(
    featuredProduct?.availability ?? "IN_STOCK"
  );
  const flipkartUrl = featuredProduct?.flipkartUrl ?? "";
  const canBuyOnFlipkart =
    availability.isAvailable && isValidFlipkartUrl(flipkartUrl);

  const heroSpecs =
    featuredProduct?.specifications && featuredProduct.specifications.length > 0
      ? featuredProduct.specifications.slice(0, 4)
      : [
          { label: "Operation", value: "One-touch LED switch" },
          { label: "Battery", value: "800mAh USB Type-C" },
          { label: "Spout", value: "304 Stainless steel" },
          { label: "Compatibility", value: "10L / 15L / 20L bottles" },
        ];

  return (
    <section
      aria-label="D PRIME Hero Showcase"
      className="relative overflow-x-clip bg-white"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 pt-4 pb-8 sm:px-6 lg:min-h-[500px] lg:grid-cols-12 lg:gap-6 lg:px-12 lg:py-6">
        {/* Left Editorial Column (Quiet-Luxury Proportions matching reference) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="order-2 flex flex-col justify-between gap-8 lg:order-1 lg:col-span-4 lg:min-h-[460px] lg:py-2"
        >
          <div className="space-y-3.5 lg:pt-4">
            <h1 className="max-w-[17ch] text-[26px] font-medium uppercase leading-[1.14] tracking-[-0.015em] text-zinc-950 sm:text-[30px]">
              {settings.heroTitle}
            </h1>

            <p className="max-w-[310px] text-[13px] leading-[1.65] text-zinc-500">
              {settings.heroDescription}
            </p>

            <div className="flex items-center gap-4 pt-2">
              <span className="text-[22px] font-medium tracking-tight text-zinc-950">
                {formatPriceINR(productPrice)}
              </span>
              <Link
                href={productHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-zinc-800"
              >
                <span>Explore Pump</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Bottom-left minimal monochrome capability marks (matching reference placement) */}
          <div className="mt-10 lg:mt-0">
            <p className="mb-3 text-[11px] font-normal tracking-wide text-zinc-400">
              D PRIME Standards
            </p>
            <div className="flex flex-wrap items-center gap-5">
              {HERO_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.title} className="flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-900/15 bg-zinc-50 text-zinc-900">
                      <Icon className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <div className="leading-tight">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-900">
                        {cap.title}
                      </p>
                      <p className="text-[10px] text-zinc-500">{cap.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Center Unboxed Studio Product Showcase floating directly on #FFFFFF */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 relative flex items-center justify-center lg:order-2 lg:col-span-4"
        >
          <div className="relative h-[340px] w-full max-w-[420px] sm:h-[420px] lg:h-[490px] [mask-image:linear-gradient(to_bottom,black_86%,transparent_100%)]">
            <Image
              src={heroSrc}
              alt={
                featuredProduct?.name ??
                "D PRIME Automatic Wireless Water Dispenser Pump"
              }
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 440px"
              className="object-contain object-center"
            />
          </div>
        </motion.div>

        {/* Right Floating Medium-Grey Spec Card (matching reference) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="order-3 flex justify-center lg:col-span-4 lg:justify-end"
        >
          <div className="w-full max-w-[365px] rounded-[22px] bg-[#9E9FA3] p-6 text-white shadow-[0_24px_60px_-30px_rgba(0,0,0,0.22)] sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-[15px] font-medium uppercase leading-snug tracking-[0.04em] text-white">
                {featuredProduct?.name ?? "D PRIME Automatic Water Pump"}
              </h2>
              <span className="shrink-0 text-[15px] font-medium tracking-tight text-white">
                {formatPriceINR(productPrice)}
              </span>
            </div>

            <p className="mt-5 mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-white/75">
              Specification
            </p>

            <dl className="divide-y divide-white/20 border-b border-white/20 text-[11px]">
              {heroSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <dt className="uppercase tracking-[0.08em] text-white/75">
                    {spec.label}
                  </dt>
                  <dd className="text-right font-normal text-white">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex items-center gap-2">
              <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[11px] font-medium text-zinc-950">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    availability.isAvailable ? "bg-emerald-600" : "bg-zinc-400"
                  }`}
                  aria-hidden="true"
                />
                {availability.label}
              </span>

              {canBuyOnFlipkart ? (
                <a
                  href={flipkartUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-zinc-950 px-4 text-[10px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-zinc-800"
                >
                  Buy on Flipkart
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Flipkart listing unavailable"
                  className="inline-flex h-10 flex-1 cursor-not-allowed items-center justify-center rounded-full bg-zinc-950/45 px-4 text-[10px] font-medium uppercase tracking-[0.12em] text-white/75"
                >
                  Unavailable
                </button>
              )}

              <Link
                href={productHref}
                aria-label="View full product details"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition-transform hover:scale-105 hover:bg-zinc-800"
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-3 text-center text-[10px] text-white/80">
              {canBuyOnFlipkart
                ? "Orders fulfilled securely on Flipkart (opens in new tab)"
                : "Flipkart purchase link is currently unavailable."}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
