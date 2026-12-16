import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { productInputSchema, sanitizePlainText } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/products/[id] failed:", error);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const body = await request.json().catch(() => null);

    // Quick status toggle support
    if (
      body &&
      typeof body === "object" &&
      ("isActive" in body || "isFeatured" in body) &&
      Object.keys(body).length <= 2 &&
      !("name" in body)
    ) {
      const updates: Partial<typeof products.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
      if (typeof body.isFeatured === "boolean") updates.isFeatured = body.isFeatured;

      const [updated] = await db
        .update(products)
        .set(updates)
        .where(eq(products.id, productId))
        .returning();

      if (!updated) {
        return NextResponse.json({ error: "Product not found." }, { status: 404 });
      }
      return NextResponse.json({ product: updated }, { status: 200 });
    }

    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product data." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const duplicateSlug = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, data.slug), ne(products.id, productId)))
      .limit(1);

    if (duplicateSlug.length > 0) {
      return NextResponse.json(
        { error: `Another product already uses slug "${data.slug}".` },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(products)
      .set({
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
        updatedAt: new Date(),
      })
      .where(eq(products.id, productId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] failed:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, productId))
      .returning({ id: products.id });

    if (!deleted) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] failed:", error);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
