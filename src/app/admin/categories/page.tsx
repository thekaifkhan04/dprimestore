import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { categories, type Category } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  let rows: Category[] = [];
  try {
    rows = await db.select().from(categories).orderBy(asc(categories.name));
  } catch {
    rows = [];
  }

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      <CategoriesManagerClient initialCategories={rows} />
    </AdminShell>
  );
}
