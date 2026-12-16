import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { admins } from "@/db/schema";
import {
  createAdminSessionToken,
  setAdminSessionCookie,
} from "@/lib/auth";
import {
  checkLoginRateLimit,
  recordFailedLoginAttempt,
  resetLoginRateLimit,
} from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

function getClientKey(request: NextRequest, email: string): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "local";
  return `${ip}:${email.toLowerCase()}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const rateKey = getClientKey(request, email);
    const limit = checkLoginRateLimit(rateKey);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Try again in ${limit.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(limit.retryAfterSeconds),
          },
        }
      );
    }

    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.email, email))
      .limit(1);

    if (!admin) {
      recordFailedLoginAttempt(rateKey);
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      admin.passwordHash
    );

    if (!passwordMatches) {
      recordFailedLoginAttempt(rateKey);
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    resetLoginRateLimit(rateKey);

    const token = await createAdminSessionToken({
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
    });
    await setAdminSessionCookie(token);

    return NextResponse.json(
      {
        ok: true,
        admin: { id: admin.id, email: admin.email, name: admin.name },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/auth/login failed:", error);
    return NextResponse.json(
      { error: "Authentication service unavailable. Verify database connection." },
      { status: 500 }
    );
  }
}
