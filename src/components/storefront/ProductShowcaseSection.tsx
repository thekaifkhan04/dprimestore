"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";
import type { Product } from "@/db/schema";
import { formatAvailabilityLabel, formatPriceINR } from "@/lib/format";
import { ProductGallery } from "./ProductGallery";
import { FlipkartBuyButton } from "./FlipkartBuyButton";
import { ProductFaqAccordion } from "./ProductFaqAccordion";
import { Reveal } from "@/components/ui/Reveal";

interface ProductShowcaseSectionProps {
  product: Product | null;
}

export function ProductShowcaseSection({ product }: ProductShowcaseSectionProps) {
  if (!product) return null;

  const availability = formatAvailabilityLabel(product.availability);

  return (
    <section
      id="product-showcase"
      aria-label="Product Gallery, Specifications and Purchase"
      className="border-t border-zinc-200/80 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Upper: Clean Image Slider + Minimal Accessible Overview */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-6" scale={0.98}>
            <ProductGallery images={product.images} productName={product.name} />
          </Reveal>

          <Reveal className="lg:col-span-6" delay={0.08}>
            <div className="max-w-xl space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-[#FAFAFB] px-3 py-1 text-xs font-medium text-zinc-900">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        availability.isAvailable
                          ? "bg-emerald-600"
                          : "bg-zinc-400"
                      }`}
                      aria-hidden="true"
                    />
                    {availability.label}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                    Official Flipkart Listing
                  </span>
                </div>

                <h2 className="text-2xl font-medium leading-tight tracking-[-0.025em] text-zinc-950 sm:text-3xl">
                  {product.name}
                </h2>

                <p className="text-2xl font-semibold tracking-tight text-zinc-950">
                  {formatPriceINR(product.price)}
                </p>

                <p className="text-[15px] leading-relaxed text-zinc-600">
                  {product.description}
                </p>
              </div>

              {/* Clean Single-Column Hairline Highlights with staggered reveal */}
              {product.keyFeatures.length > 0 && (
                <ul className="divide-y divide-zinc-200/75 border-y border-zinc-200/75">
                  {product.keyFeatures.slice(0, 4).map((feature, idx) => (
                    <motion.li
                      key={feature}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.1 + idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex items-center gap-3 py-3 text-sm text-zinc-800"
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-zinc-950"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </motion.li>
                  ))}
                </ul>
              )}

              <FlipkartBuyButton
                flipkartUrl={product.flipkartUrl}
                availability={product.availability}
                productName={product.name}
              />
            </div>
          </Reveal>
        </div>

        {/* Technical Specifications Band — Balanced 4/8 Architectural Grid */}
        {product.specifications.length > 0 && (
          <div
            id="specifications"
            className="mt-12 grid grid-cols-1 items-start gap-8 border-t border-zinc-200/80 pt-10 lg:grid-cols-12 lg:gap-12"
          >
            <Reveal className="space-y-3 lg:col-span-4">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                Complete Sheet
              </p>
              <h3 className="text-2xl font-medium tracking-[-0.02em] text-zinc-950">
                Technical Specifications
              </h3>
              <p className="max-w-xs text-sm leading-relaxed text-zinc-600">
                Verified dimensions, electrical ratings, and food-grade
                materials for everyday reliability.
              </p>
            </Reveal>

            <div className="lg:col-span-8">
              <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-200/80 sm:grid-cols-2">
                {product.specifications.map((spec, idx) => (
                  <motion.div
                    key={spec.label}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.42,
                      delay: Math.min(idx * 0.035, 0.35),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col justify-between gap-1 bg-white px-5 py-4 transition-colors hover:bg-[#FAFAFB]"
                  >
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-500">
                      {spec.label}
                    </dt>
                    <dd className="text-sm font-medium leading-snug text-zinc-950">
                      {spec.value}
                    </dd>
                  </motion.div>
                ))}
              </dl>
            </div>
          </div>
        )}

        {/* Frequently Asked Questions Band — Balanced 4/8 Split */}
        {product.faqs.length > 0 && (
          <div
            id="faq"
            className="mt-10 grid grid-cols-1 items-start gap-8 border-t border-zinc-200/80 pt-10 lg:grid-cols-12 lg:gap-12"
          >
            <Reveal className="space-y-3 lg:col-span-4">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                Support
              </p>
              <h3 className="text-2xl font-medium tracking-[-0.02em] text-zinc-950">
                Frequently Asked Questions
              </h3>
              <p className="max-w-xs text-sm leading-relaxed text-zinc-600">
                Compatibility, USB Type-C charging, and daily care guidance.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-zinc-950 underline decoration-zinc-300 underline-offset-4 transition-colors hover:decoration-zinc-950"
              >
                <span>Need more help? Contact us</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>

            <Reveal className="lg:col-span-8" delay={0.08}>
              <ProductFaqAccordion faqs={product.faqs} />
            </Reveal>
          </div>
        )}
      </div>
    </section>
  );
}
