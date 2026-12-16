import { NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { contactInputSchema, sanitizePlainText } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = contactInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid form submission.",
        },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(contactMessages)
      .values({
        name: sanitizePlainText(parsed.data.name),
        email: parsed.data.email.trim().toLowerCase(),
        subject: sanitizePlainText(parsed.data.subject),
        message: sanitizePlainText(parsed.data.message),
      })
      .returning();

    return NextResponse.json(
      { ok: true, id: created.id, message: "Thank you for reaching out to D PRIME." },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact failed:", error);
    return NextResponse.json(
      { error: "Unable to submit message right now. Please email us directly." },
      { status: 500 }
    );
  }
}
