import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories, type Category } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  let allCategories: Category[] = [];
  try {
    allCategories = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.name));
  } catch {
    allCategories = [];
  }

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      {allCategories.length === 0 ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-xs text-amber-950">
          Ensure PostgreSQL is running and at least one category exists before
          creating a product.
        </div>
      ) : (
        <ProductForm categories={allCategories} />
      )}
    </AdminShell>
  );
}
