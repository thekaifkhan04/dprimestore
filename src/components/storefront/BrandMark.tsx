import Image from "next/image";

interface BrandMarkProps {
  brandName?: string;
  logo?: string;
  inverted?: boolean;
  compact?: boolean;
}

const DEFAULT_LOGO_PATH = "/images/brand/dprime-logo.jpg";

export function BrandMark({
  brandName = "D PRIME",
  logo = DEFAULT_LOGO_PATH,
  inverted = false,
  compact = false,
}: BrandMarkProps) {
  const hasCustomLogo = Boolean(logo && logo !== DEFAULT_LOGO_PATH);

  if (hasCustomLogo) {
    return (
      <span className="inline-flex items-center gap-2.5">
        <span className="relative h-8 w-8 overflow-hidden rounded-lg bg-white/95 p-0.5 ring-1 ring-black/10">
          <Image
            src={logo}
            alt={`${brandName} logo`}
            fill
            sizes="32px"
            className="object-contain"
          />
        </span>
        <span
          className={`text-base font-semibold tracking-[-0.03em] ${
            inverted ? "text-white" : "text-zinc-950"
          }`}
        >
          {brandName}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={compact ? 24 : 28}
        height={compact ? 24 : 28}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={inverted ? "text-white" : "text-zinc-950"}
      >
        <path
          d="M14 8H36L28 24H40L15 54L24 31H14V8Z"
          fill="currentColor"
        />
        <path
          d="M38 11C49 12 56 20.5 56 31.5C56 43 47.5 52 34.5 52H26L33.5 43H35C42.2 43 46.5 38.2 46.5 31.5C46.5 25 42.6 20.6 35.5 20L38 11Z"
          fill="currentColor"
        />
      </svg>
      <span
        className={`text-[17px] font-bold tracking-[-0.04em] ${
          inverted ? "text-white" : "text-zinc-950"
        }`}
      >
        {brandName}
      </span>
    </span>
  );
}
