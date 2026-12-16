export const CANONICAL_SITE_URL = "https://dprimestore.in";

/**
 * Resolves the canonical site URL for metadata, sitemaps, and robots.txt.
 * Uses NEXT_PUBLIC_SITE_URL when configured (e.g., http://localhost:3000 in dev)
 * and falls back to https://dprimestore.in for production SEO/canonical safety.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const candidate = configured || CANONICAL_SITE_URL;

  try {
    return new URL(candidate).origin;
  } catch {
    return CANONICAL_SITE_URL;
  }
}
