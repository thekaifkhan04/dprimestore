import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { ShopCatalogueClient } from "@/components/storefront/ShopCatalogueClient";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getActiveProductsSafe,
  getCategoriesSafe,
  getFeaturedProductSafe,
  getSiteSettingsSafe,
} from "@/lib/data";
import { buildBreadcrumbJsonLd, buildItemListJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collection",
  description:
    "Explore thoughtfully selected D PRIME essentials engineered for smarter everyday living.",
  alternates: {
    canonical: "/shop",
  },
  openGraph: {
    title: "Collection | D PRIME",
    description:
      "Explore thoughtfully selected D PRIME essentials engineered for smarter everyday living.",
    url: "/shop",
  },
  twitter: {
    card: "summary_large_image",
    title: "Collection | D PRIME",
    description:
      "Explore thoughtfully selected D PRIME essentials engineered for smarter everyday living.",
  },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const [{ q, category }, settings, products, categories, featuredProduct] =
    await Promise.all([
      searchParams,
      getSiteSettingsSafe(),
      getActiveProductsSafe(),
      getCategoriesSafe(),
      getFeaturedProductSafe(),
    ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Collection", path: "/shop" },
        ])}
      />
      {products.length > 0 && <JsonLd data={buildItemListJsonLd(products)} />}
      <Navbar brandName={settings.brandName} logo={settings.logo} />

      <main className="flex-1 py-6 sm:py-8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="mb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                D PRIME Collection
              </p>
              <h1 className="text-2xl font-medium tracking-[-0.03em] text-zinc-950 sm:text-3xl">
                Explore Our Products.
              </h1>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-zinc-500">
              Select any product to view its full interactive landing showcase,
              technical specifications, and Flipkart order link.
            </p>
          </div>

          <ShopCatalogueClient
            initialProducts={products}
            categories={categories}
            initialQuery={q ?? ""}
            initialCategory={category ?? "all"}
          />
        </div>
      </main>

      <Footer settings={settings} featuredProduct={featuredProduct} />
    </div>
  );
}
