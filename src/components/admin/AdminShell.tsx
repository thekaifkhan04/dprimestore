"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/storefront/BrandMark";

interface AdminShellProps {
  children: React.ReactNode;
  adminEmail: string;
  adminName: string;
}

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderKanban },
  { label: "Homepage & Cards", href: "/admin/homepage", icon: Home },
  { label: "AI Image Prompts", href: "/admin/prompts", icon: Sparkles },
  { label: "Messages", href: "/admin/messages", icon: Mail },
  { label: "Brand Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({
  children,
  adminEmail,
  adminName,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const renderLinks = (onNavigate?: () => void) =>
    ADMIN_NAV.map((item) => {
      const Icon = item.icon;
      const isActive =
        item.href === "/admin"
          ? pathname === "/admin"
          : pathname.startsWith(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors ${
            isActive
              ? "bg-zinc-950 text-white"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
          }`}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{item.label}</span>
        </Link>
      );
    });

  return (
    <div className="flex min-h-screen bg-[#F6F6F7] text-zinc-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-zinc-200 bg-white p-5 lg:flex">
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <Link href="/admin" aria-label="D PRIME Admin">
              <BrandMark compact />
            </Link>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-zinc-600">
              Admin
            </span>
          </div>

          <nav aria-label="Admin sidebar" className="space-y-1">
            {renderLinks()}
          </nav>
        </div>

        <div className="space-y-3 border-t border-zinc-100 pt-4">
          <div className="px-1">
            <p className="truncate text-xs font-semibold text-zinc-950">
              {adminName}
            </p>
            <p className="truncate text-[11px] text-zinc-500">{adminEmail}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-between rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950"
          >
            <span>View Live Store</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Mobile/Tablet Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-900"
            >
              <Menu className="h-4 w-4" />
            </button>
            <BrandMark compact />
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-[11px] font-medium text-zinc-700"
            >
              <span>Store</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Sign out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="relative z-10 flex w-64 flex-col justify-between bg-white p-5 shadow-xl">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                  <BrandMark compact />
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close admin menu"
                    className="rounded-lg p-1 text-zinc-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {renderLinks(() => setMobileNavOpen(false))}
                </nav>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs font-medium text-zinc-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
