export function formatPriceINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isValidFlipkartUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "flipkart.com" || host.endsWith(".flipkart.com");
  } catch {
    return false;
  }
}

export function formatAvailabilityLabel(
  availability: "IN_STOCK" | "OUT_OF_STOCK" | "COMING_SOON" | string
): { label: string; isAvailable: boolean } {
  switch (availability) {
    case "IN_STOCK":
      return { label: "In Stock", isAvailable: true };
    case "COMING_SOON":
      return { label: "Coming Soon", isAvailable: false };
    case "OUT_OF_STOCK":
    default:
      return { label: "Out of Stock", isAvailable: false };
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
