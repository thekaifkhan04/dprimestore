import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({ ok: true, database: "connected" }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        database: "unreachable",
        message: error instanceof Error ? error.message : "Database check failed",
      },
      { status: 503 }
    );
  }
}
