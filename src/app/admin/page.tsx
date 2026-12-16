import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import {
  ArrowUpRight,
  Home,
  Mail,
  Package,
  Plus,
  Settings,
  Sparkles,
} from "lucide-react";
import { db } from "@/db";
import { contactMessages, products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatAvailabilityLabel, formatPriceINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let totalProducts = 0;
  let activeProducts = 0;
  let featuredProducts = 0;
  let totalMessages = 0;
  let recentProducts: (typeof products.$inferSelect)[] = [];
  let dbError = "";

  try {
    const [
      [totalRow],
      [activeRow],
      [featuredRow],
      [messagesRow],
      latestProducts,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(products),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(products)
        .where(eq(products.isActive, true)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(products)
        .where(eq(products.isFeatured, true)),
      db.select({ count: sql<number>`count(*)::int` }).from(contactMessages),
      db.select().from(products).orderBy(desc(products.updatedAt)).limit(5),
    ]);

    totalProducts = totalRow?.count ?? 0;
    activeProducts = activeRow?.count ?? 0;
    featuredProducts = featuredRow?.count ?? 0;
    totalMessages = messagesRow?.count ?? 0;
    recentProducts = latestProducts;
  } catch {
    dbError =
      "PostgreSQL is not reachable yet. Start Docker PostgreSQL (`docker compose up -d`), run `pnpm db:migrate` and `pnpm db:seed`.";
  }

  const stats = [
    { label: "Total Products", value: totalProducts },
    { label: "Active Products", value: activeProducts },
    { label: "Featured Products", value: featuredProducts },
    { label: "Inquiries", value: totalMessages },
  ];

  const quickActions = [
    { label: "Add New Product", href: "/admin/products/new", icon: Plus },
    { label: "Edit Hero & 3 Cards", href: "/admin/homepage", icon: Home },
    { label: "AI Image Prompts", href: "/admin/prompts", icon: Sparkles },
    { label: "Brand & Logo Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
              Dashboard Overview
            </p>
            <h1 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-zinc-950">
              Welcome back, {session.name}
            </h1>
          </div>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Product</span>
          </Link>
        </div>

        {dbError && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs font-medium text-amber-950">
            {dbError}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200/80 bg-white p-5"
            >
              <p className="text-xs text-zinc-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white p-5 transition-colors hover:border-zinc-950"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-950">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-zinc-950">
                    {action.label}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              </Link>
            );
          })}
        </div>

        {/* Recent Products */}
        <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-zinc-700" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-zinc-950">
                Recent Products
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-zinc-600 hover:text-zinc-950"
            >
              Manage all &rarr;
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No products found in the database.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Product</th>
                    <th className="px-6 py-3 font-medium">Price</th>
                    <th className="px-6 py-3 font-medium">Availability</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {recentProducts.map((p) => {
                    const avail = formatAvailabilityLabel(p.availability);
                    return (
                      <tr key={p.id} className="hover:bg-zinc-50/60">
                        <td className="px-6 py-3.5 font-medium text-zinc-950">
                          {p.name}
                        </td>
                        <td className="px-6 py-3.5 text-zinc-700">
                          {formatPriceINR(p.price)}
                        </td>
                        <td className="px-6 py-3.5 text-zinc-600">{avail.label}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                              p.isActive
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {p.isActive ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            href={`/admin/products/${p.id}`}
                            className="font-medium text-zinc-950 underline underline-offset-4"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Link to Customer Messages */}
        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-zinc-700" aria-hidden="true" />
            <span className="text-xs font-medium text-zinc-700">
              Customer contact form submissions ({totalMessages})
            </span>
          </div>
          <Link
            href="/admin/messages"
            className="text-xs font-semibold text-zinc-950 underline underline-offset-4"
          >
            View Messages
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}
