import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { WhyChooseSection } from "@/components/storefront/WhyChooseSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFeaturedProductSafe, getSiteSettingsSafe } from "@/lib/data";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about D PRIME's mission, vision, and design philosophy for modern everyday living.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us | D PRIME",
    description:
      "Learn about D PRIME's mission, vision, and design philosophy for modern everyday living.",
    url: "/about",
  },
};

export default async function AboutPage() {
  const [settings, featuredProduct] = await Promise.all([
    getSiteSettingsSafe(),
    getFeaturedProductSafe(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ])}
      />
      <Navbar brandName={settings.brandName} logo={settings.logo} />

      <main className="flex-1">
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
            <div className="max-w-3xl">
              <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                About {settings.brandName}
              </p>
              <h1 className="text-3xl font-medium leading-[1.12] tracking-[-0.03em] text-zinc-950 sm:text-5xl">
                Designed Around Quiet, Reliable Daily Utility.
              </h1>
              <p className="mt-6 text-base leading-relaxed text-zinc-600 sm:text-lg">
                {settings.aboutIntro}
              </p>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                { title: "Our Mission", body: settings.mission },
                { title: "Our Vision", body: settings.vision },
                { title: "Brand Philosophy", body: settings.philosophy },
              ].map((card, idx) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-zinc-200/80 bg-[#FAFAFB] p-7"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                    0{idx + 1} · {card.title}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-600">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap gap-3">
              <Link
                href="/#product-showcase"
                className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white"
              >
                <span>Explore Product</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-zinc-950 hover:border-zinc-950"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </section>

        <WhyChooseSection />
      </main>

      <Footer settings={settings} featuredProduct={featuredProduct} />
    </div>
  );
}
