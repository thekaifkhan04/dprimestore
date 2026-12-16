import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ProductWithCategory } from "@/lib/data";
import { formatAvailabilityLabel, formatPriceINR } from "@/lib/format";

interface ProductCardProps {
  product: ProductWithCategory;
}

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images?.[0]?.url ?? "/images/products/hero-pump-cutout.png";
  const imageAlt = product.images?.[0]?.alt || product.name;
  const availability = formatAvailabilityLabel(product.availability);
  const isTransparentCutout = image.toLowerCase().endsWith(".png");

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-[20px] border border-zinc-200/85 bg-white transition-all duration-300 hover:border-zinc-400 hover:shadow-[0_18px_45px_-28px_rgba(0,0,0,0.16)]"
    >
      <div
        className={`relative aspect-[4/3.6] w-full overflow-hidden bg-[#F7F7F9] ${
          isTransparentCutout ? "p-5" : ""
        }`}
      >
        <div className="relative h-full w-full">
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 32vw"
            className={`${
              isTransparentCutout ? "object-contain" : "object-cover"
            } transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
          />
        </div>

        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          {product.isFeatured ? (
            <span className="rounded-full bg-zinc-950 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-white">
              Featured
            </span>
          ) : (
            <span />
          )}

          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/90 bg-white/95 px-2.5 py-1 text-[10px] font-medium text-zinc-800 backdrop-blur-sm">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                availability.isAvailable ? "bg-emerald-600" : "bg-zinc-400"
              }`}
              aria-hidden="true"
            />
            {availability.label}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {product.categoryName && (
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
              {product.categoryName}
            </p>
          )}
          <h2 className="mt-1 text-base font-medium leading-snug tracking-[-0.015em] text-zinc-950">
            {product.name}
          </h2>
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-zinc-500">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3.5">
          <span className="text-lg font-semibold tracking-tight text-zinc-950">
            {formatPriceINR(product.price)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-white transition-colors group-hover:bg-zinc-800">
            <span>Explore</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
