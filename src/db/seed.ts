import { existsSync } from "node:fs";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, getPool } from "./index";
import {
  admins,
  articles,
  categories,
  featuredCards,
  products,
  siteSettings,
} from "./schema";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

async function seed() {
  console.log("Seeding D PRIME database...");

  // 1. Seed default Admin account (idempotent)
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@dprime.in").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  const adminName = process.env.ADMIN_NAME ?? "D PRIME Admin";

  const existingAdmin = await db
    .select()
    .from(admins)
    .where(eq(admins.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await db.insert(admins).values({
      email: adminEmail,
      name: adminName,
      passwordHash,
    });
    console.log(`Created admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // 2. Seed initial Category
  const categorySlug = "home-kitchen-water-accessories";
  let [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, categorySlug))
    .limit(1);

  if (!category) {
    [category] = await db
      .insert(categories)
      .values({
        name: "Home & Kitchen / Water Accessories",
        slug: categorySlug,
        description:
          "Thoughtfully selected hydration and kitchen accessories built for everyday convenience.",
      })
      .returning();
    console.log(`Created category: ${category.name}`);
  }

  // 3. Seed first Product: D PRIME Automatic Wireless Water Dispenser Pump
  const productSlug = "automatic-water-dispenser-pump";
  let [product] = await db
    .select()
    .from(products)
    .where(eq(products.slug, productSlug))
    .limit(1);

  if (!product) {
    [product] = await db
      .insert(products)
      .values({
        name: "D PRIME Automatic Wireless Water Dispenser Pump",
        slug: productSlug,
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
        categoryId: category.id,
        flipkartUrl:
          "https://www.flipkart.com/REPLACE-WITH-PRODUCT-SLUG/p/REPLACE-WITH-PRODUCT-ID",
        availability: "IN_STOCK",
        isActive: true,
        isFeatured: true,
      })
      .returning();
    console.log(`Created product: ${product.name}`);
  }

  // 4. Seed initial 3 Articles
  const seedArticles = [
    {
      title: "Inside the D PRIME Automatic Water Dispenser: Materials & Design",
      slug: "inside-dprime-water-dispenser-materials-and-design",
      category: "Product Highlights",
      excerpt:
        "A closer look at the 304 stainless steel spout, food-grade silicone hose, and 800mAh USB Type-C architecture.",
      content: `Everyday hydration shouldn't require lifting heavy 20-litre water cans or dealing with leaky manual taps.\n\nThe D PRIME Automatic Wireless Water Dispenser Pump pairs a minimalist matte ABS exterior with a detachable 304 stainless steel spout and a 55 cm food-grade silicone suction hose.\n\nAt the top sits a single capacitive touch switch with a subtle blue LED status ring. Pressing once activates a quiet 5W electric pump that delivers a steady 1.5 to 2.0 litres per minute—clean, predictable, and effortless for every member of the household.\n\nPowered by an internal 800mAh battery and modern USB Type-C charging (5V 1A, 2.5–3 hours full charge), the unit eliminates tangled counter cords while fitting most standard 10L, 15L, and 20L water bottles.`,
      coverImage: "/images/cards/card-highlights.jpg",
      relatedProductId: product.id,
      isPublished: true,
    },
    {
      title: "Smart Living: Four-Step Setup & Care for Effortless Hydration",
      slug: "smart-living-four-step-setup-and-care",
      category: "Smart Living",
      excerpt:
        "How to assemble, seat, and maintain your wireless water pump in under a minute for clean daily dispensing.",
      content: `Setting up the D PRIME Automatic Wireless Water Dispenser Pump takes less than a minute with zero tools.\n\n1. Install the Stainless Steel Spout: Gently press the curved 304 stainless steel outlet into the front silicone grommet until firmly seated.\n2. Attach the Silicone Hose: Connect the 55 cm food-grade silicone hose to the bottom intake port.\n3. Seat on the Bottle: Lower the universal bottle adapter cleanly over the neck of your 10L, 15L, or 20L water bottle.\n4. Press to Dispense: Tap the top LED power button to start continuous flow, and tap again to stop.\n\nFor ongoing care, detach and rinse the silicone hose periodically with clean water and avoid dispensing water hotter than 60°C.`,
      coverImage: "/images/cards/card-smart-living.jpg",
      relatedProductId: product.id,
      isPublished: true,
    },
    {
      title: "D PRIME Brand Launch: Thoughtful Essentials for Modern Homes",
      slug: "dprime-brand-launch-thoughtful-essentials",
      category: "Latest Updates",
      excerpt:
        "Introducing D PRIME—our curated approach to practical, refined everyday products available directly via Flipkart.",
      content: `Welcome to D PRIME. We started with a straightforward goal: remove friction from everyday routines through thoughtfully selected, reliable household products.\n\nInstead of overwhelming shelves with dozens of near-identical gadgets, we focus on clear specifications, dependable materials, and clean industrial styling that belongs naturally on your counter.\n\nOur inaugural release, the D PRIME Automatic Wireless Water Dispenser Pump, brings quiet wireless convenience to any home kitchen, study, or workspace—and can be ordered directly through Flipkart with full product details maintained right here on our platform.`,
      coverImage: "/images/cards/card-updates.jpg",
      relatedProductId: product.id,
      isPublished: true,
    },
  ];

  for (const item of seedArticles) {
    const existing = await db
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.slug, item.slug))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(articles).values(item);
      console.log(`Created article: ${item.title}`);
    }
  }

  // 5. Seed initial 3 Swipeable Featured Cards
  const existingCards = await db.select().from(featuredCards);
  if (existingCards.length === 0) {
    await db.insert(featuredCards).values([
      {
        badge: "Product Highlights",
        title: "One-Touch Precision. USB-C Powered.",
        description:
          "Explore the 800mAh battery, 304 stainless steel spout, and 1.5–2.0 L/min flow engineered into a 300g wireless silhouette.",
        image: "/images/cards/card-highlights.jpg",
        link: "/#engineering-assembly",
        promotedProductId: product.id,
        displayOrder: 1,
        isActive: true,
      },
      {
        badge: "Smart Living",
        title: "Set Up in Seconds. Built for Daily Care.",
        description:
          "Four intuitive steps from unboxing to effortless pouring across standard 10L, 15L, and 20L water jars.",
        image: "/images/cards/card-smart-living.jpg",
        link: "/#product-showcase",
        promotedProductId: product.id,
        displayOrder: 2,
        isActive: true,
      },
      {
        badge: "Latest Updates",
        title: "Introducing D PRIME Smart Living.",
        description:
          "Discover our philosophy of quiet functionality, transparent specs, and seamless Flipkart fulfillment.",
        image: "/images/cards/card-updates.jpg",
        link: "/about",
        promotedProductId: product.id,
        displayOrder: 3,
        isActive: true,
      },
    ]);
    console.log("Created 3 initial Featured Cards.");
  }

  // 6. Seed SiteSettings
  const existingSettings = await db.select().from(siteSettings).limit(1);
  if (existingSettings.length === 0) {
    await db.insert(siteSettings).values({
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
    });
    console.log("Created initial SiteSettings.");
  }

  console.log("D PRIME database seed complete.");
}

seed()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await getPool().end();
  });
