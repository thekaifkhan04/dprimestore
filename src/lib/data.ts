import { asc, desc, eq, and, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  products,
  siteSettings,
  type Category,
  type Product,
  type SiteSettings,
} from "@/db/schema";

const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  brandName: "D PRIME",
  logo: "/images/brand/dprime-logo.jpg",
  heroEyebrow: "SERIES 01 · SMART HYDRATION",
  heroTitle: "Discover Smarter Living with D PRIME.",
  heroDescription:
    "Thoughtfully selected products designed to make everyday life simpler, smarter, and more convenient.",
  heroImage: "/images/products/hero-pump-cutout.png",
  aboutIntro:
    "Built around effortless daily living, D PRIME brings together practical engineering, clean materials, and modern minimalist form for the contemporary home.",
  mission:
    "To deliver dependable, thoughtfully curated everyday essentials that remove small daily frictions without unnecessary complexity.",
  vision:
    "To become a trusted household benchmark for quiet functionality, honest specifications, and timeless industrial design.",
  philosophy:
    "Every product we introduce is chosen for real utility, clean materials, and intuitive operation—nothing superfluous, nothing exaggerated.",
  contactEmail: "support@dprime.in",
  contactPhone: "+91 98000 00000",
  contactAddress: "Bengaluru, Karnataka, India",
  socialLinks: {
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    x: "https://x.com",
  },
  footerText: "© 2026 D PRIME. All rights reserved. Designed for smarter everyday living.",
  updatedAt: new Date(),
};

const FALLBACK_FEATURED_PRODUCT: Product = {
  id: 1,
  name: "D PRIME Automatic Wireless Water Dispenser Pump",
  slug: "automatic-water-dispenser-pump",
  shortDescription:
    "One-touch USB Type-C rechargeable water dispenser engineered with a 304 stainless steel spout and universal 10L–20L bottle fit.",
  description:
    "Make everyday water dispensing easier with the D PRIME Automatic Wireless Water Dispenser Pump. Designed for convenient one-touch operation, this portable electric pump provides an easy way to dispense water from compatible large water bottles. Built with an ABS body, a detachable 304 stainless steel water outlet, and a food-grade silicone suction hose, it delivers smooth 1.5–2.0 L/min flow with quiet, cable-free convenience across your kitchen, office, or travel setup.",
  price: 599,
  images: [
    {
      url: "/images/products/hero-pump-cutout.png",
      alt: "D PRIME Automatic Wireless Water Dispenser Pump studio front view",
    },
    {
      url: "/images/cards/card-highlights.jpg",
      alt: "D PRIME pump LED touch switch and stainless steel spout close-up",
    },
    {
      url: "/images/cards/card-smart-living.jpg",
      alt: "D PRIME Automatic Wireless Water Dispenser Pump in a modern kitchen",
    },
    {
      url: "/images/cards/card-updates.jpg",
      alt: "D PRIME pump with detached spout and USB Type-C cable",
    },
    {
      url: "/images/products/pump-exploded-cutout.png",
      alt: "D PRIME Automatic Wireless Water Dispenser Pump exploded architecture",
    },
  ],
  keyFeatures: [
    "One-touch LED power button operation",
    "800mAh USB Type-C rechargeable battery",
    "304 stainless steel water outlet spout",
    "Portable and lightweight (approx. 300g)",
    "Low-noise high-efficiency pump motor",
    "Universal bottle adapter for 10L, 15L & 20L bottles",
    "Food-grade 55 cm detachable silicone hose",
    "1.5 – 2.0 L/min steady water flow",
  ],
  specifications: [
    { label: "Product Name", value: "D PRIME Automatic Wireless Water Dispenser Pump" },
    { label: "Material", value: "ABS Plastic, 304 Stainless Steel, Food-Grade Silicone" },
    { label: "Weight", value: "300g (Approx.)" },
    { label: "Dimensions", value: "13.5 cm (H) × 7.5 cm (Dia) · Spout 10 cm" },
    { label: "Battery Capacity", value: "800mAh Rechargeable" },
    { label: "Charging Interface", value: "USB Type-C" },
    { label: "Charging Time", value: "2.5 – 3 Hours" },
    { label: "Rated Power", value: "5W" },
    { label: "Rated Voltage", value: "5V ⎓ 1A" },
    { label: "Hose Length", value: "55 cm" },
    { label: "Water Flow Rate", value: "1.5 – 2.0 L/min" },
    { label: "Compatibility", value: "Fits most 10L / 15L / 20L water bottles" },
    { label: "Operating Note", value: "Do not use hot water above 60°C" },
    {
      label: "What's in the Box",
      value: "1× Dispenser Pump, 1× Silicone Hose (55 cm), 1× USB Type-C Cable, 1× User Manual",
    },
  ],
  faqs: [
    {
      question: "Which water bottles are compatible with the D PRIME dispenser pump?",
      answer:
        "Its universal bottle adapter is designed to fit standard 10L, 15L, and 20L water jars and barrels.",
    },
    {
      question: "How do I charge the pump and how long does charging take?",
      answer:
        "Connect the included USB Type-C cable to any 5V 1A USB power source. A full charge of the 800mAh battery takes approximately 2.5 to 3 hours.",
    },
    {
      question: "How do I install and clean the pump?",
      answer:
        "Attach the 304 stainless steel spout and food-grade 55 cm silicone hose, place the pump onto the bottle neck, and press the top touch button. Both the spout and silicone hose detach easily for regular rinsing.",
    },
    {
      question: "Can I use it with hot water?",
      answer:
        "No. For safe operation and material longevity, do not use water above 60°C.",
    },
  ],
  categoryId: 1,
  flipkartUrl: "https://www.flipkart.com/REPLACE-WITH-PRODUCT-SLUG/p/REPLACE-WITH-PRODUCT-ID",
  availability: "IN_STOCK",
  isActive: true,
  isFeatured: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

export async function getSiteSettingsSafe(): Promise<SiteSettings> {
  try {
    const [settings] = await db.select().from(siteSettings).limit(1);
    return settings ?? FALLBACK_SETTINGS;
  } catch {
    return FALLBACK_SETTINGS;
  }
}

export async function getFeaturedProductSafe(): Promise<Product | null> {
  try {
    const [featured] = await db
      .select()
      .from(products)
      .where(and(eq(products.isActive, true), eq(products.isFeatured, true)))
      .orderBy(desc(products.updatedAt))
      .limit(1);
    if (featured) return featured;

    const [anyActive] = await db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(desc(products.createdAt))
      .limit(1);
    return anyActive ?? null;
  } catch {
    return FALLBACK_FEATURED_PRODUCT;
  }
}

export type ProductWithCategory = Product & {
  categoryName?: string;
  categorySlug?: string;
};

export async function getActiveProductsSafe(): Promise<ProductWithCategory[]> {
  try {
    const rows = await db
      .select({
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.isActive, true))
      .orderBy(desc(products.isFeatured), desc(products.createdAt));

    return rows.map((row) => ({
      ...row.product,
      categoryName: row.categoryName ?? undefined,
      categorySlug: row.categorySlug ?? undefined,
    }));
  } catch {
    return [
      {
        ...FALLBACK_FEATURED_PRODUCT,
        categoryName: "Home & Kitchen / Water Accessories",
        categorySlug: "home-kitchen-water-accessories",
      },
    ];
  }
}

export async function getRelatedProductsSafe(
  categoryId: number,
  excludeProductId: number
): Promise<ProductWithCategory[]> {
  try {
    const rows = await db
      .select({
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(
          eq(products.isActive, true),
          eq(products.categoryId, categoryId),
          ne(products.id, excludeProductId)
        )
      )
      .orderBy(desc(products.isFeatured), desc(products.createdAt))
      .limit(4);

    return rows.map((row) => ({
      ...row.product,
      categoryName: row.categoryName ?? undefined,
      categorySlug: row.categorySlug ?? undefined,
    }));
  } catch {
    return [];
  }
}

export async function getProductBySlugSafe(
  slug: string
): Promise<(Product & { category: Category | null }) | null> {
  try {
    const [row] = await db
      .select({
        product: products,
        category: categories,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.slug, slug), eq(products.isActive, true)))
      .limit(1);

    if (!row) return null;
    return {
      ...row.product,
      category: row.category ?? null,
    };
  } catch {
    if (slug === FALLBACK_FEATURED_PRODUCT.slug) {
      return {
        ...FALLBACK_FEATURED_PRODUCT,
        category: {
          id: 1,
          name: "Home & Kitchen / Water Accessories",
          slug: "home-kitchen-water-accessories",
          description: "Thoughtfully selected hydration and kitchen accessories.",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      };
    }
    return null;
  }
}

export async function getCategoriesSafe(): Promise<Category[]> {
  try {
    return await db.select().from(categories).orderBy(asc(categories.name));
  } catch {
    return [
      {
        id: 1,
        name: "Home & Kitchen / Water Accessories",
        slug: "home-kitchen-water-accessories",
        description:
          "Thoughtfully selected hydration and kitchen accessories built for everyday convenience.",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
  }
}
