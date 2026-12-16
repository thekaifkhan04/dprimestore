import { ExternalLink } from "lucide-react";
import { formatAvailabilityLabel, isValidFlipkartUrl } from "@/lib/format";

interface FlipkartBuyButtonProps {
  flipkartUrl: string;
  availability: string;
  productName: string;
}

export function FlipkartBuyButton({
  flipkartUrl,
  availability,
  productName,
}: FlipkartBuyButtonProps) {
  const status = formatAvailabilityLabel(availability);
  const hasValidUrl = isValidFlipkartUrl(flipkartUrl);
  const canPurchase = status.isAvailable && hasValidUrl;

  if (!canPurchase) {
    const message = !hasValidUrl
      ? "Flipkart purchase link is currently unavailable for this product."
      : availability === "COMING_SOON"
      ? "This product is launching soon on Flipkart."
      : "This product is currently out of stock.";

    return (
      <div className="space-y-2.5">
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-zinc-200 px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500"
        >
          <span>Buy from Flipkart — Unavailable</span>
        </button>
        <p className="text-xs text-zinc-500">{message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <a
        href={flipkartUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Buy ${productName} from Flipkart (opens in new tab)`}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-zinc-950 px-6 py-4 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-sm transition-all duration-200 hover:bg-zinc-800 active:scale-[0.99]"
      >
        <span>Buy from Flipkart</span>
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </a>
      <p className="text-[11px] text-zinc-500">
        You will be redirected to Flipkart in a new browser tab to complete your
        order.
      </p>
    </div>
  );
}
