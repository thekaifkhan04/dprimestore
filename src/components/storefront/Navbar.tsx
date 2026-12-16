"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, LayoutGrid, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface NavbarProps {
  brandName: string;
  logo: string;
}

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const QUICK_SECTIONS = [
  { label: "Flagship Landing", subtitle: "Hero & key specifications", href: "/" },
  { label: "All Products", subtitle: "Browse D PRIME collection", href: "/shop" },
  {
    label: "Engineering & Specs",
    subtitle: "Exploded architecture & specifications",
    href: "/#engineering-assembly",
  },
  {
    label: "Gallery & Buy on Flipkart",
    subtitle: "Images, zoom, full specs & FAQs",
    href: "/#product-showcase",
  },
];

export function Navbar({ brandName, logo }: NavbarProps) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setSectionsOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    let scrollTimer: number | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 14);
      if (y > 40) {
        setIsScrolling(true);
        if (scrollTimer) window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => setIsScrolling(false), 450);
      } else {
        setIsScrolling(false);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollTimer) window.clearTimeout(scrollTimer);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSectionsOpen(false);
        setMobileOpen(false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSectionsOpen(false);
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const isSqueezed = isScrolling && !sectionsOpen && !mobileOpen && !isHovered;

  const activeNavLabel =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    )?.label ?? "Explore";

  return (
    <header
      ref={headerRef}
      className="pointer-events-none sticky top-0 z-50 h-[76px] w-full px-3 pt-3 sm:h-[84px] sm:px-6 sm:pt-4"
    >
      <div className="relative mx-auto flex max-w-[1400px] justify-center">
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`pointer-events-auto flex w-full items-center justify-between rounded-full border transition-[max-width,height,padding,background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isSqueezed
              ? "h-[48px] max-w-[260px] overflow-hidden border-zinc-300/80 bg-white/95 px-4 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.22)] backdrop-blur-2xl sm:max-w-[310px]"
              : scrolled || sectionsOpen || mobileOpen
                ? "h-[62px] max-w-[1400px] border-zinc-200/90 bg-white/95 px-4 shadow-[0_18px_42px_-18px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.04] backdrop-blur-xl sm:h-[64px] sm:px-6"
                : "h-[62px] max-w-[1400px] border-zinc-200/75 bg-white/90 px-4 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.03] backdrop-blur-lg sm:h-[64px] sm:px-6"
          }`}
        >
          {/* Left Brand Mark */}
          <Link
            href="/"
            className="inline-flex shrink-0 items-center rounded-full py-1 pr-1 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-950"
            aria-label={`${brandName} Home`}
          >
            <BrandMark brandName={brandName} logo={logo} compact={isSqueezed} />
          </Link>

          {isSqueezed && (
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-950" />
              <span className="whitespace-nowrap font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-600">
                {activeNavLabel}
              </span>
            </div>
          )}

          {/* Desktop Links + Clean Grey Action Capsule */}
          <div
            className={
              isSqueezed
                ? "hidden"
                : "hidden items-center gap-6 md:flex lg:gap-7"
            }
          >
            <nav
              aria-label="Primary navigation"
              className="flex shrink-0 items-center gap-5 lg:gap-6"
            >
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`whitespace-nowrap text-[13px] tracking-[0.01em] transition-colors ${
                      isActive
                        ? "font-semibold text-zinc-950"
                        : "font-normal text-zinc-500 hover:text-zinc-950"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#A1A2A6] p-1 shadow-inner">
              <button
                type="button"
                onClick={() => setSectionsOpen((prev) => !prev)}
                aria-label="Jump to sections"
                aria-expanded={sectionsOpen}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                  sectionsOpen
                    ? "bg-zinc-950 text-white"
                    : "bg-white text-zinc-900 hover:scale-105"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <Link
                href="/shop"
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-950 transition-colors hover:bg-zinc-100"
              >
                <span>Shop</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Mobile Drawer Toggle */}
          <div className={isSqueezed ? "hidden" : "flex items-center gap-2 md:hidden"}>
            <Link
              href="/#product-showcase"
              className="rounded-full bg-zinc-950 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
            >
              Order
            </Link>
            <button
              type="button"
              onClick={() => {
                setSectionsOpen(false);
                setMobileOpen((prev) => !prev);
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900"
              aria-expanded={mobileOpen}
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Desktop Sections Quick Jump Popover */}
        <AnimatePresence>
          {sectionsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto absolute top-[calc(100%+10px)] right-0 z-50 w-full max-w-[360px]"
            >
              <div className="rounded-[22px] border border-zinc-200/90 bg-white/95 p-4 shadow-[0_28px_64px_-22px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                    Explore Page
                  </span>
                  <button
                    type="button"
                    onClick={() => setSectionsOpen(false)}
                    aria-label="Close section menu"
                    className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {QUICK_SECTIONS.map((sec) => (
                    <Link
                      key={sec.href}
                      href={sec.href}
                      onClick={() => setSectionsOpen(false)}
                      className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/70 px-3.5 py-2.5 transition-colors hover:border-zinc-200 hover:bg-zinc-100"
                    >
                      <div>
                        <p className="text-xs font-semibold text-zinc-950">
                          {sec.label}
                        </p>
                        <p className="text-[11px] text-zinc-500">{sec.subtitle}</p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto absolute top-[calc(100%+10px)] right-0 left-0 z-50 overflow-hidden rounded-[22px] border border-zinc-200/90 bg-white/95 p-3 shadow-xl backdrop-blur-2xl md:hidden"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-zinc-800 hover:bg-zinc-100"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-zinc-400" />
                  </Link>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
