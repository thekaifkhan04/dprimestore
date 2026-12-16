import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const siteUrl = getSiteUrl();
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "D PRIME",
  title: {
    default: "D PRIME — Discover Smarter Living",
    template: "%s | D PRIME",
  },
  description:
    "Thoughtfully selected products designed to make everyday life simpler, smarter, and more convenient.",
  keywords: [
    "D PRIME",
    "dprimestore",
    "automatic water dispenser pump",
    "wireless water dispenser",
    "USB Type-C water pump",
    "20L bottle water dispenser",
    "smart home essentials India",
  ],
  authors: [{ name: "D PRIME", url: siteUrl }],
  creator: "D PRIME",
  publisher: "D PRIME",
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "D PRIME",
    title: "D PRIME — Discover Smarter Living",
    description:
      "Thoughtfully selected products designed to make everyday life simpler, smarter, and more convenient.",
    images: [
      {
        url: "/images/brand/og-dprime.png",
        width: 1200,
        height: 630,
        alt: "D PRIME Automatic Wireless Water Dispenser Pump",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "D PRIME — Discover Smarter Living",
    description:
      "Thoughtfully selected products designed to make everyday life simpler, smarter, and more convenient.",
    images: ["/images/brand/og-dprime.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-zinc-950 flex flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
