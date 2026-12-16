import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { ContactForm } from "@/components/storefront/ContactForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFeaturedProductSafe, getSiteSettingsSafe } from "@/lib/data";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the D PRIME customer support and brand team.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact | D PRIME",
    description: "Get in touch with the D PRIME customer support and brand team.",
    url: "/contact",
  },
};

export default async function ContactPage() {
  const [settings, featuredProduct] = await Promise.all([
    getSiteSettingsSafe(),
    getFeaturedProductSafe(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-zinc-950">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <Navbar brandName={settings.brandName} logo={settings.logo} />

      <main className="flex-1 py-8 sm:py-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                Contact {settings.brandName}
              </p>
              <h1 className="text-3xl font-medium tracking-[-0.03em] text-zinc-950 sm:text-4xl">
                We&apos;re Here to Help.
              </h1>
              <p className="text-sm leading-relaxed text-zinc-500">
                Questions about product compatibility, setup, or Flipkart orders?
                Reach out using the form or our direct contact channels below.
              </p>

              <div className="space-y-4 border-t border-zinc-200/80 pt-6 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-zinc-900" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">Email</p>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="font-medium text-zinc-950 hover:underline"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>

                {settings.contactPhone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 text-zinc-900" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-zinc-400">Phone</p>
                      <p className="font-medium text-zinc-950">
                        {settings.contactPhone}
                      </p>
                    </div>
                  </div>
                )}

                {settings.contactAddress && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-zinc-900" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-zinc-400">Location</p>
                      <p className="font-medium text-zinc-950">
                        {settings.contactAddress}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings} featuredProduct={featuredProduct} />
    </div>
  );
}
