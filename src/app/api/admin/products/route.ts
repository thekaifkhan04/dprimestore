import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { productInputSchema, sanitizePlainText } from "@/lib/validation";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db
      .select({
        product: products,
        categoryName: categories.name,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(desc(products.updatedAt));

    return NextResponse.json(
      {
        products: rows.map((r) => ({
          ...r.product,
          categoryName: r.categoryName ?? "Uncategorized",
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/admin/products failed:", error);
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = productInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product data." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const existingSlug = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, data.slug))
      .limit(1);

    if (existingSlug.length > 0) {
      return NextResponse.json(
        { error: `A product with slug "${data.slug}" already exists.` },
        { status: 409 }
      );
    }

    const [created] = await db
      .insert(products)
      .values({
        name: sanitizePlainText(data.name),
        slug: data.slug,
        shortDescription: sanitizePlainText(data.shortDescription),
        description: sanitizePlainText(data.description),
        price: data.price,
        categoryId: data.categoryId,
        flipkartUrl: data.flipkartUrl.trim(),
        availability: data.availability,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
        images: data.images.map((img) => ({
          url: img.url.trim(),
          alt: sanitizePlainText(img.alt),
          publicId: img.publicId,
        })),
        keyFeatures: data.keyFeatures.map(sanitizePlainText).filter(Boolean),
        specifications: data.specifications.map((s) => ({
          label: sanitizePlainText(s.label),
          value: sanitizePlainText(s.value),
        })),
        faqs: data.faqs.map((f) => ({
          question: sanitizePlainText(f.question),
          answer: sanitizePlainText(f.answer),
        })),
      })
      .returning();

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products failed:", error);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
