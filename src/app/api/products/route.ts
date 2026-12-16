import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    const categorySlug = (searchParams.get("category") ?? "").trim();
    const featuredOnly = searchParams.get("featured") === "true";

    const conditions = [eq(products.isActive, true)];

    if (featuredOnly) {
      conditions.push(eq(products.isFeatured, true));
    }

    if (q) {
      const pattern = `%${q}%`;
      const searchExpr = or(
        ilike(products.name, pattern),
        ilike(products.shortDescription, pattern),
        ilike(products.description, pattern)
      );
      if (searchExpr) conditions.push(searchExpr);
    }

    if (categorySlug && categorySlug !== "all") {
      const [cat] = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, categorySlug))
        .limit(1);
      if (!cat) {
        return NextResponse.json({ products: [] }, { status: 200 });
      }
      conditions.push(eq(products.categoryId, cat.id));
    }

    const rows = await db
      .select({
        product: products,
        category: {
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
        },
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(desc(products.isFeatured), desc(products.createdAt));

    return NextResponse.json(
      {
        products: rows.map((r) => ({
          ...r.product,
          category: r.category,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/products failed:", error);
    return NextResponse.json(
      { error: "Unable to load products right now." },
      { status: 500 }
    );
  }
}
