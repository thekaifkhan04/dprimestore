import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { featuredCards, siteSettings } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { homepageUpdateSchema, sanitizePlainText } from "@/lib/validation";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [settings] = await db.select().from(siteSettings).limit(1);
    const cards = await db
      .select()
      .from(featuredCards)
      .orderBy(asc(featuredCards.displayOrder))
      .limit(3);

    return NextResponse.json({ settings: settings ?? null, cards }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/homepage failed:", error);
    return NextResponse.json({ error: "Failed to load homepage data." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = homepageUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid homepage payload." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    await db.transaction(async (tx) => {
      const [existingSettings] = await tx.select().from(siteSettings).limit(1);

      if (existingSettings) {
        await tx
          .update(siteSettings)
          .set({
            heroEyebrow: sanitizePlainText(data.heroEyebrow),
            heroTitle: sanitizePlainText(data.heroTitle),
            heroDescription: sanitizePlainText(data.heroDescription),
            heroImage: data.heroImage.trim(),
            updatedAt: new Date(),
          })
          .where(eq(siteSettings.id, existingSettings.id));
      }

      for (const card of data.cards) {
        if (card.id) {
          await tx
            .update(featuredCards)
            .set({
              badge: sanitizePlainText(card.badge),
              title: sanitizePlainText(card.title),
              description: sanitizePlainText(card.description),
              image: card.image.trim(),
              link: card.link.trim(),
              promotedProductId: card.promotedProductId ?? null,
              displayOrder: card.displayOrder,
              isActive: card.isActive,
              updatedAt: new Date(),
            })
            .where(eq(featuredCards.id, card.id));
        } else {
          await tx.insert(featuredCards).values({
            badge: sanitizePlainText(card.badge),
            title: sanitizePlainText(card.title),
            description: sanitizePlainText(card.description),
            image: card.image.trim(),
            link: card.link.trim(),
            promotedProductId: card.promotedProductId ?? null,
            displayOrder: card.displayOrder,
            isActive: card.isActive,
          });
        }
      }
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/homepage failed:", error);
    return NextResponse.json({ error: "Failed to save homepage content." }, { status: 500 });
  }
}
