import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/storefront/Navbar";
import { HeroSection } from "@/components/storefront/HeroSection";
import { WhyChooseSection } from "@/components/storefront/WhyChooseSection";
import { EngineeringExplodedSection } from "@/components/storefront/EngineeringExplodedSection";
import { ProductShowcaseSection } from "@/components/storefront/ProductShowcaseSection";
import { LifestyleShowcaseSection } from "@/components/storefront/LifestyleShowcaseSection";
import { Footer } from "@/components/storefront/Footer";
import { getProductBySlugSafe, getSiteSettingsSafe } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugSafe(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const image = product.images?.[0]?.url;

  return {
    title: product.name,
    description: product.shortDescription,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | D PRIME`,
      description: product.shortDescription,
      url: `/products/${product.slug}`,
      images: image ? [{ url: image, alt: product.name }] : undefined,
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
