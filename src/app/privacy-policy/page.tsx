import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { getFeaturedProductSafe, getSiteSettingsSafe } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for D PRIME.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default async function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <div className="space-y-4 text-sm leading-relaxed text-zinc-600">
            <p>
              {settings.brandName} respects your privacy. This website serves as a
              brand showcase and product information portal. We do not collect
              payment card details or process internal checkout transactions on
              this domain.
            </p>
            <p>
              When you choose to purchase a product, you are redirected to
              Flipkart, where Flipkart&apos;s own privacy policy and terms govern your
              order, payment, and shipping details.
            </p>
            <p>
              Information submitted voluntarily through our Contact form (such as
              your name, email address, and message) is used solely to respond to
              your inquiry. For any privacy questions, contact us at{" "}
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
