import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { getFeaturedProductSafe, getSiteSettingsSafe } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and Conditions for using the D PRIME website.",
  alternates: {
    canonical: "/terms",
  },
};

export default async function TermsPage() {
  const [settings, featuredProduct] = await Promise.all([
    getSiteSettingsSafe(),
    getFeaturedProductSafe(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <Navbar brandName={settings.brandName} logo={settings.logo} />
      <main className="flex-1 py-16">
        <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
            Legal
          </p>
          <h1 className="text-3xl font-medium tracking-[-0.025em] text-zinc-950">
            Terms &amp; Conditions
          </h1>
          <div className="space-y-4 text-sm leading-relaxed text-zinc-600">
            <p>
              Welcome to {settings.brandName}. By accessing this website, you
              agree to use it strictly for lawful informational and browsing
              purposes.
            </p>
            <p>
              Product specifications, availability, and pricing displayed on this
              site are maintained for informational clarity. Final checkout,
              payment, shipping, and return policies are governed by the
              respective Flipkart product listing at the time of purchase.
            </p>
            <p>
              All D PRIME brand trademarks, product imagery, and editorial
              content remain the intellectual property of {settings.brandName}.
              For inquiries, email{" "}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="font-medium text-zinc-950 underline"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <Footer settings={settings} featuredProduct={featuredProduct} />
    </div>
  );
}
