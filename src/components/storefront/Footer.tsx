import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product, SiteSettings } from "@/db/schema";
import { formatPriceINR } from "@/lib/format";
import { BrandMark } from "./BrandMark";
import { FooterWordmark } from "./FooterWordmark";

interface FooterProps {
  settings: SiteSettings;
  featuredProduct?: Product | null;
}

export function Footer({ settings, featuredProduct }: FooterProps) {
  const socials = [
    { label: "Instagram", href: settings.socialLinks?.instagram },
    { label: "YouTube", href: settings.socialLinks?.youtube },
    { label: "Facebook", href: settings.socialLinks?.facebook },
    { label: "X / Twitter", href: settings.socialLinks?.x },
    { label: "LinkedIn", href: settings.socialLinks?.linkedin },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  const productHref = "/#product-showcase";

  const footerLinkGlow =
    "transition-all duration-200 hover:text-white hover:[text-shadow:0_0_12px_rgba(255,255,255,0.55)]";

  return (
    <footer className="overflow-hidden bg-[#0A0A0A] text-white">
      <div className="mx-auto max-w-[1440px] px-4 pt-12 pb-6 sm:px-6 lg:px-12 lg:pt-14">
        {/* Top Brand + Featured Mini Card matching UI reference */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-center">
          <div className="max-w-md space-y-3">
            <BrandMark brandName={settings.brandName} logo={settings.logo} inverted />
            <p className="text-xs leading-relaxed text-zinc-400">
              {settings.heroDescription}
            </p>
          </div>

          {featuredProduct && (
            <Link
              href={productHref}
              className="group flex w-full max-w-[340px] items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white p-1">
                <Image
                  src={
                    featuredProduct.images?.[0]?.url ??
                    "/images/products/hero-pump-cutout.png"
                  }
                  alt={featuredProduct.name}
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-400">
                  Flagship Product
                </p>
                <p className="mt-0.5 truncate text-xs font-medium text-white">
                  {featuredProduct.name}
                </p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-300">
                  <span>{formatPriceINR(featuredProduct.price)}</span>
                  <span className="inline-flex items-center gap-1 text-white/80 group-hover:text-white">
                    Explore <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Navigation, Legal, Contact & Social Columns */}
        <div className="grid grid-cols-2 gap-8 py-10 sm:grid-cols-4 lg:gap-10">
          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Explore
            </p>
            <ul className="space-y-2.5 text-xs text-zinc-300">
              <li>
                <Link href="/" className={footerLinkGlow}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className={footerLinkGlow}>
                  Shop
                </Link>
              </li>
              <li>
                <Link href="/about" className={footerLinkGlow}>
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className={footerLinkGlow}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Legal
            </p>
            <ul className="space-y-2.5 text-xs text-zinc-300">
              <li>
                <Link href="/privacy-policy" className={footerLinkGlow}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className={footerLinkGlow}>
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Contact
            </p>
            <ul className="space-y-2.5 text-xs text-zinc-300">
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className={footerLinkGlow}
                >
                  {settings.contactEmail}
                </a>
              </li>
              {settings.contactPhone && (
                <li className={`text-zinc-400 ${footerLinkGlow}`}>
                  {settings.contactPhone}
                </li>
              )}
              {settings.contactAddress && (
                <li className={`text-zinc-400 ${footerLinkGlow}`}>
                  {settings.contactAddress}
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Connect
            </p>
            {socials.length > 0 ? (
              <ul className="space-y-2.5 text-xs text-zinc-300">
                {socials.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 ${footerLinkGlow}`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-zinc-500">Official Flipkart storefront</p>
            )}
          </div>
        </div>

        {/* Monumental Oversized Brand Wordmark with cursor-tracked outline glow */}
        <FooterWordmark brandName={settings.brandName} />

        {/* Copyright Bottom Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-zinc-500 sm:flex-row">
          <p className={footerLinkGlow}>{settings.footerText}</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className={footerLinkGlow}>
              Privacy
            </Link>
            <Link href="/terms" className={footerLinkGlow}>
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
