import type { Category, Product, ProductFaq, SiteSettings } from "@/db/schema";
import { formatAvailabilityLabel, formatPriceINR, isValidFlipkartUrl } from "@/lib/format";
import { getSiteUrl, resolveSiteUrl } from "@/lib/site";

function mapSchemaAvailability(availability: string): string {
  switch (availability) {
    case "IN_STOCK":
      return "https://schema.org/InStock";
    case "COMING_SOON":
      return "https://schema.org/PreOrder";
    case "OUT_OF_STOCK":
    default:
      return "https://schema.org/OutOfStock";
  }
}

export function buildOrganizationJsonLd(settings: SiteSettings) {
  const siteUrl = getSiteUrl();
  const sameAs = Object.values(settings.socialLinks ?? {})
    .map((url) => url?.trim())
    .filter((url): url is string => Boolean(url && url.startsWith("http")));

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    url: siteUrl,
    logo: resolveSiteUrl(settings.logo),
    description: settings.heroDescription,
    email: settings.contactEmail,
    ...(settings.contactPhone ? { telephone: settings.contactPhone } : {}),
    ...(settings.contactAddress
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: settings.contactAddress,
            addressCountry: "IN",
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebSiteJsonLd(settings: SiteSettings) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.brandName,
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildProductJsonLd(product: Product, brandName: string) {
  const productUrl = resolveSiteUrl(`/products/${product.slug}`);
  const images = (product.images ?? [])
    .map((img) => resolveSiteUrl(img.url))
    .filter(Boolean);
  const offerUrl = isValidFlipkartUrl(product.flipkartUrl)
    ? product.flipkartUrl
    : productUrl;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    sku: product.slug,
    url: productUrl,
    ...(images.length > 0 ? { image: images } : {}),
    brand: {
      "@type": "Brand",
      name: brandName,
    },
    offers: {
      "@type": "Offer",
      url: offerUrl,
      priceCurrency: "INR",
      price: product.price,
      availability: mapSchemaAvailability(product.availability),
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: brandName,
      },
    },
  };
}

export function buildFaqJsonLd(faqs: ProductFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: resolveSiteUrl(item.path),
    })),
  };
}

export function buildItemListJsonLd(products: Product[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((product, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: product.name,
      url: resolveSiteUrl(`/products/${product.slug}`),
    })),
  };
}

export function buildLlmsTxtContent(
  settings: SiteSettings,
  products: Product[],
  categories: Category[]
): string {
  const siteUrl = getSiteUrl();
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const lines: string[] = [
    `# ${settings.brandName}`,
    "",
    `> ${settings.heroDescription}`,
    "",
    `${settings.aboutIntro}`,
    "",
    "## Storefront Pages",
    `- [Home](${siteUrl}/): Flagship product showcase, engineering breakdown, and brand highlights`,
    `- [Shop Collection](${siteUrl}/shop): Full product catalog with category filtering and search`,
    `- [About Us](${siteUrl}/about): Mission, vision, and brand philosophy`,
    `- [Contact](${siteUrl}/contact): Customer support and inquiries`,
    `- [Privacy Policy](${siteUrl}/privacy-policy): Privacy practices`,
    `- [Terms & Conditions](${siteUrl}/terms): Terms of use`,
    "",
    "## Products",
  ];

  if (products.length === 0) {
    lines.push("- No active products currently listed.");
  } else {
    for (const product of products) {
      const productUrl = resolveSiteUrl(`/products/${product.slug}`);
      const { label: stockLabel } = formatAvailabilityLabel(product.availability);
      const categoryName = categoryMap.get(product.categoryId) ?? "Everyday Essentials";

      lines.push(
        "",
        `### ${product.name}`,
        `- URL: ${productUrl}`,
        `- Category: ${categoryName}`,
        `- Price: ${formatPriceINR(product.price)} (INR)`,
        `- Availability: ${stockLabel}`,
        ...(isValidFlipkartUrl(product.flipkartUrl)
          ? [`- Official Purchase Link (Flipkart): ${product.flipkartUrl}`]
          : []),
        `- Summary: ${product.shortDescription}`
      );

      if (product.keyFeatures?.length) {
        lines.push(`- Key Features: ${product.keyFeatures.join("; ")}`);
      }

      if (product.specifications?.length) {
        const specs = product.specifications
          .map((spec) => `${spec.label}: ${spec.value}`)
          .join(" | ");
        lines.push(`- Specifications: ${specs}`);
      }
    }
  }

  lines.push(
    "",
    "## Contact",
    `- Website: ${siteUrl}`,
    `- Email: ${settings.contactEmail}`,
    ...(settings.contactPhone ? [`- Phone: ${settings.contactPhone}`] : []),
    ...(settings.contactAddress ? [`- Location: ${settings.contactAddress}`] : []),
    ""
  );

  return lines.join("\n");
}

