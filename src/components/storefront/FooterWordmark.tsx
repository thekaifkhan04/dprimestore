"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";

interface FooterWordmarkProps {
  brandName: string;
}

export function FooterWordmark({ brandName }: FooterWordmarkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCursor({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const wordmarkStyle: React.CSSProperties = {
    fontSize: "clamp(3.6rem, 15.5vw, 13rem)",
  };

  const maskStyle: React.CSSProperties = cursor
    ? {
        WebkitMaskImage: `radial-gradient(210px circle at ${cursor.x}px ${cursor.y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 75%)`,
        maskImage: `radial-gradient(210px circle at ${cursor.x}px ${cursor.y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 75%)`,
      }
    : {
        opacity: 0,
      };

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursor(null)}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
      className="relative cursor-default select-none pt-6 pb-4 text-center font-bold uppercase leading-[0.82] tracking-[-0.055em]"
      style={wordmarkStyle}
    >
      {/* Base outline: paintOrder "stroke fill" with #0A0A0A fill hides overlapping variable-font paths */}
      <span
        className="block text-[#0A0A0A]"
        style={{
          paintOrder: "stroke fill",
          WebkitTextStroke: "2.5px rgba(255, 255, 255, 0.14)",
        }}
      >
        {brandName}
      </span>

      {/* Cursor-tracked localized bright outline overlay (no background bloom) */}
      <span
        className="pointer-events-none absolute inset-x-0 top-6 block text-[#0A0A0A] transition-opacity duration-200"
        style={{
          ...maskStyle,
          paintOrder: "stroke fill",
          WebkitTextStroke: "2.5px rgba(255, 255, 255, 0.92)",
          opacity: cursor ? 1 : 0,
        }}
      >
        {brandName}
      </span>
    </motion.div>
  );
}
