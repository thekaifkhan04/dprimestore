import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { categoryInputSchema, sanitizePlainText } from "@/lib/validation";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db.select().from(categories).orderBy(asc(categories.name));
    return NextResponse.json({ categories: rows }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/categories failed:", error);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = categoryInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category data." },
        { status: 400 }
      );
    }

    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, parsed.data.slug))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: `Category slug "${parsed.data.slug}" already exists.` },
        { status: 409 }
      );
    }

    const [created] = await db
      .insert(categories)
      .values({
        name: sanitizePlainText(parsed.data.name),
        slug: parsed.data.slug,
        description: sanitizePlainText(parsed.data.description),
      })
      .returning();

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/categories failed:", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
