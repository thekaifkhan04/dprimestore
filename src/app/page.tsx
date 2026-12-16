import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/Navbar";
import { HeroSection } from "@/components/storefront/HeroSection";
import { WhyChooseSection } from "@/components/storefront/WhyChooseSection";
import { EngineeringExplodedSection } from "@/components/storefront/EngineeringExplodedSection";
import { ProductShowcaseSection } from "@/components/storefront/ProductShowcaseSection";
import { LifestyleShowcaseSection } from "@/components/storefront/LifestyleShowcaseSection";
import { Footer } from "@/components/storefront/Footer";
import { getFeaturedProductSafe, getSiteSettingsSafe } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [settings, featuredProduct] = await Promise.all([
    getSiteSettingsSafe(),
    getFeaturedProductSafe(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <Navbar brandName={settings.brandName} logo={settings.logo} />
      <main className="flex-1">
        <HeroSection settings={settings} featuredProduct={featuredProduct} />
        <WhyChooseSection />
        <EngineeringExplodedSection featuredProduct={featuredProduct} />
        <ProductShowcaseSection product={featuredProduct} />
        <LifestyleShowcaseSection featuredProduct={featuredProduct} />
      </main>
      <Footer settings={settings} featuredProduct={featuredProduct} />
    </div>
  );
}
