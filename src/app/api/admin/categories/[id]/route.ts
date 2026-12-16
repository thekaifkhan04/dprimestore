import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { categoryInputSchema, sanitizePlainText } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const categoryId = Number(id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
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

    const duplicate = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.slug, parsed.data.slug), ne(categories.id, categoryId)))
      .limit(1);

    if (duplicate.length > 0) {
      return NextResponse.json(
        { error: `Category slug "${parsed.data.slug}" already exists.` },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(categories)
      .set({
        name: sanitizePlainText(parsed.data.name),
        slug: parsed.data.slug,
        description: sanitizePlainText(parsed.data.description),
        updatedAt: new Date(),
      })
      .where(eq(categories.id, categoryId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    return NextResponse.json({ category: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/admin/categories/[id] failed:", error);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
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
  const categoryId = Number(id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }

  try {
    const assignedProducts = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.categoryId, categoryId))
      .limit(1);

    if (assignedProducts.length > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete this category while products are assigned to it. Reassign those products first.",
        },
        { status: 409 }
      );
    }

    const [deleted] = await db
      .delete(categories)
      .where(eq(categories.id, categoryId))
      .returning({ id: categories.id });

    if (!deleted) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/categories/[id] failed:", error);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
