import { NextResponse } from "next/server";
import {
  getActiveProductsSafe,
  getCategoriesSafe,
  getSiteSettingsSafe,
} from "@/lib/data";
import { buildLlmsTxtContent } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const [settings, products, categories] = await Promise.all([
    getSiteSettingsSafe(),
    getActiveProductsSafe(),
    getCategoriesSafe(),
  ]);

  const body = buildLlmsTxtContent(settings, products, categories);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
