import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/storefront/Navbar";
import { HeroSection } from "@/components/storefront/HeroSection";
import { WhyChooseSection } from "@/components/storefront/WhyChooseSection";
import { EngineeringExplodedSection } from "@/components/storefront/EngineeringExplodedSection";
import { ProductShowcaseSection } from "@/components/storefront/ProductShowcaseSection";
import { LifestyleShowcaseSection } from "@/components/storefront/LifestyleShowcaseSection";
import { Footer } from "@/components/storefront/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProductBySlugSafe, getSiteSettingsSafe } from "@/lib/data";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugSafe(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: { index: false, follow: false },
    };
  }

  const images = (product.images ?? []).map((img) => ({
    url: img.url,
    alt: img.alt || product.name,
  }));

  return {
    title: product.name,
    description: product.shortDescription,
    keywords: [product.name, "D PRIME", ...(product.keyFeatures ?? []).slice(0, 5)],
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | D PRIME`,
      description: product.shortDescription,
      url: `/products/${product.slug}`,
      images: images.length > 0 ? images : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | D PRIME`,
      description: product.shortDescription,
      images: images[0]?.url ? [images[0].url] : undefined,
    },
  };
}

export default async function ProductLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlugSafe(slug),
    getSiteSettingsSafe(),
  ]);

  if (!product) {
    notFound();
  }

  const isFlagshipPump = product.slug === "automatic-water-dispenser-pump";

  const pageSettings = {
    ...settings,
    heroTitle: product.name,
    heroDescription: product.shortDescription,
    heroImage: product.images?.[0]?.url || settings.heroImage,
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Collection", path: "/shop" },
          { name: product.name, path: `/products/${product.slug}` },
        ])}
      />
      <JsonLd data={buildProductJsonLd(product, settings.brandName)} />
      {product.faqs?.length > 0 && (
        <JsonLd data={buildFaqJsonLd(product.faqs)} />
      )}
      <Navbar brandName={settings.brandName} logo={settings.logo} />
      <main className="flex-1">
        <HeroSection settings={pageSettings} featuredProduct={product} />
        <WhyChooseSection />
        <EngineeringExplodedSection featuredProduct={product} />
        <ProductShowcaseSection product={product} />
        {isFlagshipPump && (
          <LifestyleShowcaseSection featuredProduct={product} />
        )}
      </main>
      <Footer settings={settings} featuredProduct={product} />
    </div>
  );
}
