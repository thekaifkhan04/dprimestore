"use client";

import { motion } from "motion/react";
import { CheckCircle2, HeartHandshake, Layers, Zap } from "lucide-react";

const PILLARS = [
  {
    icon: CheckCircle2,
    title: "Quality-Focused Selection",
    description:
      "Curated food-grade materials and dependable everyday construction built for lasting home utility.",
  },
  {
    icon: Zap,
    title: "Everyday Convenience",
    description:
      "Intuitive one-touch wireless operation engineered to remove small daily kitchen frictions.",
  },
  {
    icon: Layers,
    title: "Modern Minimalist Form",
    description:
      "Clean monochrome geometry and restrained detailing that sit naturally in contemporary spaces.",
  },
  {
    icon: HeartHandshake,
    title: "Customer Satisfaction",
    description:
      "Honest technical specifications, clear usage guidance, and reliable fulfillment via Flipkart.",
  },
];

export function WhyChooseSection() {
  return (
    <section
      aria-label="Why Choose D PRIME"
      className="border-y border-zinc-200/75 bg-[#F6F6F7] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        <div className="mb-7 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
            Why Choose D PRIME
          </span>
          <span className="text-xs text-zinc-500">
            Practical engineering · Zero unnecessary complexity
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col items-center text-center"
              >
                <span className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300/80 bg-white text-zinc-900">
                  <Icon className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                </span>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-950">
                  {pillar.title}
                </h3>
                <p className="mt-2 max-w-[260px] text-[12px] leading-relaxed text-zinc-500">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
