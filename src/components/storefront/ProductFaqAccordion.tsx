"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import type { ProductFaq } from "@/db/schema";

interface ProductFaqAccordionProps {
  faqs: ProductFaq[];
}

export function ProductFaqAccordion({ faqs }: ProductFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (faqs.length === 0) return null;

  return (
    <div className="divide-y divide-zinc-200/80 border-y border-zinc-200/80">
      {faqs.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="py-4">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 py-1 text-left"
            >
              <span className="text-sm font-medium text-zinc-950 sm:text-base">
                {item.question}
              </span>
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-700 transition-transform duration-200 ${
                  isOpen ? "rotate-45 bg-zinc-950 text-white border-zinc-950" : ""
                }`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pt-3 pr-10 text-sm leading-relaxed text-zinc-600">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
