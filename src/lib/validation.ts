import { z } from "zod";
import { isValidFlipkartUrl } from "./format";

export function sanitizePlainText(value: string): string {
  return value.replace(/[<>]/g, "").trim();
}

export function isValidImageSrc(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidLinkTarget(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const productImageSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(isValidImageSrc, "Image must be a valid local path or http(s) URL."),
  alt: z.string().trim().max(180).default(""),
  publicId: z.string().trim().optional(),
});

export const productSpecSchema = z.object({
  label: z.string().trim().min(1, "Specification label is required.").max(100),
  value: z.string().trim().min(1, "Specification value is required.").max(250),
});

export const productFaqSchema = z.object({
  question: z.string().trim().min(3, "FAQ question is required.").max(240),
  answer: z.string().trim().min(3, "FAQ answer is required.").max(1000),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(160),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  shortDescription: z.string().trim().min(10, "Short description is too short.").max(400),
  description: z.string().trim().min(20, "Full description is too short.").max(6000),
  price: z.coerce.number().int().min(1, "Price must be at least ₹1.").max(10000000),
  categoryId: z.coerce.number().int().positive("Select a valid category."),
  flipkartUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || isValidFlipkartUrl(val),
      "Flipkart URL must be empty or a valid https://flipkart.com product URL."
    ),
  availability: z.enum(["IN_STOCK", "OUT_OF_STOCK", "COMING_SOON"]),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  images: z.array(productImageSchema).min(1, "At least one product image is required."),
  keyFeatures: z.array(z.string().trim().min(1).max(200)).default([]),
  specifications: z.array(productSpecSchema).default([]),
  faqs: z.array(productFaqSchema).default([]),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  description: z.string().trim().max(500).default(""),
});

export const featuredCardInputSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  badge: z.string().trim().max(60).default(""),
  title: z.string().trim().min(2, "Card title is required.").max(140),
  description: z.string().trim().min(5, "Card description is required.").max(360),
  image: z
    .string()
    .trim()
    .refine(isValidImageSrc, "Card image must be a valid path or URL."),
  link: z
    .string()
    .trim()
    .refine(isValidLinkTarget, "Link must start with / or https://."),
  promotedProductId: z.coerce.number().int().positive().nullable().optional(),
  displayOrder: z.coerce.number().int().min(1).max(10),
  isActive: z.boolean(),
});

export const homepageUpdateSchema = z.object({
  heroEyebrow: z.string().trim().min(2).max(100),
  heroTitle: z.string().trim().min(3).max(180),
  heroDescription: z.string().trim().min(10).max(500),
  heroImage: z.string().trim().refine(isValidImageSrc, "Hero image must be valid."),
  cards: z.array(featuredCardInputSchema).length(3, "Exactly 3 featured cards are required."),
});

export const articleInputSchema = z.object({
  title: z.string().trim().min(4, "Title is required.").max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  category: z.string().trim().min(2).max(80),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20).max(20000),
  coverImage: z.string().trim().refine(isValidImageSrc, "Cover image must be valid."),
  relatedProductId: z.coerce.number().int().positive().nullable().optional(),
  isPublished: z.boolean(),
});

export const siteSettingsInputSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  logo: z.string().trim().refine(isValidImageSrc, "Logo path/URL must be valid."),
  aboutIntro: z.string().trim().min(10).max(1000),
  mission: z.string().trim().min(10).max(1000),
  vision: z.string().trim().min(10).max(1000),
  philosophy: z.string().trim().min(10).max(1000),
  contactEmail: z.string().trim().email("Enter a valid contact email."),
  contactPhone: z.string().trim().max(40).default(""),
  contactAddress: z.string().trim().max(240).default(""),
  socialLinks: z.object({
    instagram: z.string().trim().optional().default(""),
    youtube: z.string().trim().optional().default(""),
    facebook: z.string().trim().optional().default(""),
    x: z.string().trim().optional().default(""),
    linkedin: z.string().trim().optional().default(""),
  }),
  footerText: z.string().trim().min(4).max(300),
});

export const contactInputSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Please enter a subject.").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});
