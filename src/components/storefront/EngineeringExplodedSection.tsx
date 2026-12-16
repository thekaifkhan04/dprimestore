"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Product } from "@/db/schema";

interface EngineeringExplodedSectionProps {
  featuredProduct?: Product | null;
}

const DEFAULT_SPECS = [
  { label: "Materials", value: "ABS Plastic · 304 Stainless Steel · Food-Grade Silicone" },
  { label: "Power & Motor", value: "5W High-Efficiency Low-Noise Pump (5V ⎓ 1A)" },
  { label: "Battery & Charge", value: "800mAh Rechargeable · USB Type-C (2.5–3 hrs)" },
  { label: "Flow & Fit", value: "1.5 – 2.0 L/min · Universal 10L / 15L / 20L Bottles" },
];

export function EngineeringExplodedSection({
  featuredProduct,
}: EngineeringExplodedSectionProps) {
  const isFlagshipPump =
    !featuredProduct || featuredProduct.slug === "automatic-water-dispenser-pump";

  const visualSrc = isFlagshipPump
    ? "/images/products/pump-exploded-cutout.png"
    : featuredProduct.images?.[1]?.url ??
      featuredProduct.images?.[0]?.url ??
      "/images/products/pump-exploded-cutout.png";

  const specs =
    featuredProduct?.specifications && featuredProduct.specifications.length > 0
      ? featuredProduct.specifications.slice(0, 4)
      : DEFAULT_SPECS;

  return (
    <section
      id="engineering-assembly"
      aria-label="Precision Engineering"
      className="scroll-mt-24 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Clean Exploded / Architectural Product Visual matching UI reference */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mb-10 aspect-[16/8.5] w-full max-w-[920px]"
        >
          <Image
            src={visualSrc}
            alt={
              featuredProduct
                ? `${featuredProduct.name} internal architecture`
                : "D PRIME Automatic Wireless Water Dispenser Pump exploded architecture"
            }
            fill
            sizes="(max-width: 1024px) 94vw, 920px"
            className="object-contain"
          />
        </motion.div>

        {/* 2-Column Editorial + Technical Summary */}
        <div className="grid grid-cols-1 items-start gap-8 border-t border-zinc-200/80 pt-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <p className="mb-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
              Precision Engineering
            </p>
            <h2 className="text-2xl font-medium leading-tight tracking-[-0.025em] text-zinc-950 sm:text-3xl">
              Precision Engineering.
              <br />
              Quiet Daily Performance.
            </h2>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-zinc-500 sm:text-sm">
              {featuredProduct?.shortDescription ??
                "Every internal element—from the capacitive LED touch board to the 304 stainless steel outlet—is designed for clean delivery and everyday convenience."}
            </p>
          </motion.div>

          <div className="lg:col-span-7">
            <p className="mb-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
              Technical Summary
            </p>
            <dl className="divide-y divide-zinc-200/80 border-y border-zinc-200/80">
              {specs.map((spec, idx) => (
                <motion.div
                  key={spec.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:items-center sm:gap-4"
                >
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-500 sm:col-span-4">
                    {spec.label}
                  </dt>
                  <dd className="text-[13px] font-medium text-zinc-950 sm:col-span-8">
                    {spec.value}
                  </dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
