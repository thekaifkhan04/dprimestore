import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type ProductImage = {
  url: string;
  alt: string;
  publicId?: string;
};

export type ProductSpecification = {
  label: string;
  value: string;
};

export type ProductFaq = {
  question: string;
  answer: string;
};

export type ProductAvailability = "IN_STOCK" | "OUT_OF_STOCK" | "COMING_SOON";

export type SocialLinks = {
  instagram?: string;
  youtube?: string;
  facebook?: string;
  x?: string;
  linkedin?: string;
};

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    shortDescription: text("short_description").notNull(),
    description: text("description").notNull(),
    price: integer("price").notNull(),
    images: jsonb("images").$type<ProductImage[]>().notNull().default([]),
    keyFeatures: jsonb("key_features").$type<string[]>().notNull().default([]),
    specifications: jsonb("specifications").$type<ProductSpecification[]>().notNull().default([]),
    faqs: jsonb("faqs").$type<ProductFaq[]>().notNull().default([]),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    flipkartUrl: text("flipkart_url").notNull().default(""),
    availability: text("availability").$type<ProductAvailability>().notNull().default("IN_STOCK"),
    isActive: boolean("is_active").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("products_category_idx").on(table.categoryId),
    index("products_active_featured_idx").on(table.isActive, table.isFeatured),
  ]
);

export const featuredCards = pgTable(
  "featured_cards",
  {
    id: serial("id").primaryKey(),
    badge: text("badge").notNull().default(""),
    title: text("title").notNull(),
    description: text("description").notNull(),
    image: text("image").notNull(),
    link: text("link").notNull(),
    promotedProductId: integer("promoted_product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    displayOrder: integer("display_order").notNull().default(1),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("featured_cards_order_idx").on(table.isActive, table.displayOrder)]
);

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    category: text("category").notNull().default("Smart Living"),
    excerpt: text("excerpt").notNull(),
    content: text("content").notNull(),
    coverImage: text("cover_image").notNull(),
    relatedProductId: integer("related_product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    isPublished: boolean("is_published").notNull().default(true),
    publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("articles_published_idx").on(table.isPublished, table.publishedAt)]
);

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  brandName: text("brand_name").notNull().default("D PRIME"),
  logo: text("logo").notNull().default("/images/brand/dprime-logo.jpg"),
  heroEyebrow: text("hero_eyebrow").notNull().default("SERIES 01 · SMART HYDRATION"),
  heroTitle: text("hero_title").notNull(),
  heroDescription: text("hero_description").notNull(),
  heroImage: text("hero_image").notNull(),
  aboutIntro: text("about_intro").notNull(),
  mission: text("mission").notNull(),
  vision: text("vision").notNull(),
  philosophy: text("philosophy").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone").notNull().default(""),
  contactAddress: text("contact_address").notNull().default(""),
  socialLinks: jsonb("social_links").$type<SocialLinks>().notNull().default({}),
  footerText: text("footer_text").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Admin = typeof admins.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type FeaturedCard = typeof featuredCards.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
