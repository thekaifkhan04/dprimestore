import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ProductsManagerClient,
  type AdminProductRow,
} from "@/components/admin/ProductsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  let rows: AdminProductRow[] = [];
  let dbWarning = "";

  try {
    const result = await db
      .select({
        product: products,
        categoryName: categories.name,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(desc(products.updatedAt));

    rows = result.map((r) => ({
      ...r.product,
      categoryName: r.categoryName ?? "Uncategorized",
    }));
  } catch {
    dbWarning = "Database unreachable. Start PostgreSQL to manage products.";
  }

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      {dbWarning && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs font-medium text-amber-950">
          {dbWarning}
        </div>
      )}
      <ProductsManagerClient initialProducts={rows} />
    </AdminShell>
  );
}
