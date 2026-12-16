import { redirect } from "next/navigation";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { featuredCards, products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettingsSafe } from "@/lib/data";
import { AdminShell } from "@/components/admin/AdminShell";
import { HomepageEditorClient } from "@/components/admin/HomepageEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const settings = await getSiteSettingsSafe();
  let cards: (typeof featuredCards.$inferSelect)[] = [];
  let allProducts: (typeof products.$inferSelect)[] = [];

  try {
    [cards, allProducts] = await Promise.all([
      db
        .select()
        .from(featuredCards)
        .orderBy(asc(featuredCards.displayOrder))
        .limit(3),
      db.select().from(products).orderBy(desc(products.updatedAt)),
    ]);
  } catch {
    cards = [];
    allProducts = [];
  }

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      <HomepageEditorClient
        initialSettings={settings}
        initialCards={cards}
        products={allProducts}
      />
    </AdminShell>
  );
}
