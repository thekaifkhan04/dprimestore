import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const [row] = await db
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
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);

    if (!row) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        product: {
          ...row.product,
          category: row.category,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/products/[slug] failed:", error);
    return NextResponse.json(
      { error: "Unable to load product details." },
      { status: 500 }
    );
  }
}
