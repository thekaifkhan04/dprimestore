import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { sanitizePlainText, siteSettingsInputSchema } from "@/lib/validation";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [settings] = await db.select().from(siteSettings).limit(1);
    return NextResponse.json({ settings: settings ?? null }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/settings failed:", error);
    return NextResponse.json({ error: "Failed to load brand settings." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = siteSettingsInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid site settings." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const [existing] = await db.select().from(siteSettings).limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Site settings record not initialized. Run db:seed first." },
        { status: 404 }
      );
    }

    const [updated] = await db
      .update(siteSettings)
      .set({
        brandName: sanitizePlainText(data.brandName),
        logo: data.logo.trim(),
        aboutIntro: sanitizePlainText(data.aboutIntro),
        mission: sanitizePlainText(data.mission),
        vision: sanitizePlainText(data.vision),
        philosophy: sanitizePlainText(data.philosophy),
        contactEmail: data.contactEmail.trim(),
        contactPhone: sanitizePlainText(data.contactPhone),
        contactAddress: sanitizePlainText(data.contactAddress),
        socialLinks: {
          instagram: data.socialLinks.instagram?.trim() ?? "",
          youtube: data.socialLinks.youtube?.trim() ?? "",
          facebook: data.socialLinks.facebook?.trim() ?? "",
          x: data.socialLinks.x?.trim() ?? "",
          linkedin: data.socialLinks.linkedin?.trim() ?? "",
        },
        footerText: sanitizePlainText(data.footerText),
        updatedAt: new Date(),
      })
      .where(eq(siteSettings.id, existing.id))
      .returning();

    return NextResponse.json({ settings: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/settings failed:", error);
    return NextResponse.json({ error: "Failed to save brand settings." }, { status: 500 });
  }
}
