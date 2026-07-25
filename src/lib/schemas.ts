import { z } from "zod";

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  categories: z.array(z.string()).default([]),
  brands: z.array(z.string()).default([]),
  genders: z.array(z.string()).default([]),
  disciplines: z.array(z.string()).default([]),
  levels: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  conditions: z.array(z.string()).default([]),
  years: z.array(z.coerce.number().int().min(2000).max(2100)).default([]),
  priceMin: z.coerce.number().min(0).optional(),
  priceMax: z.coerce.number().min(0).optional(),
  waistMin: z.coerce.number().min(0).optional(),
  waistMax: z.coerce.number().min(0).optional(),
  inStock: z.boolean().optional(),
  promotion: z.boolean().optional(),
  bindingsIncluded: z.boolean().optional(),
  sort: z
    .enum([
      "popularity",
      "newest",
      "price-asc",
      "price-desc",
      "promotion",
      "name-asc",
      "name-desc",
    ])
    .default("popularity"),
  page: z.coerce.number().int().positive().default(1),
});

export const newsletterSchema = z.object({
  email: z.string().email("Saisissez une adresse e-mail valide."),
  consent: z.literal(true, { error: "Votre consentement est requis." }),
});

export const loginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide."),
  password: z.string().min(8, "8 caractères minimum."),
});

export const checkoutSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  address: z.string().min(5),
  postalCode: z.string().regex(/^\d{5}$/),
  city: z.string().min(2),
  country: z.literal("FR"),
  promoCode: z.string().trim().max(40).optional(),
});

export const adminProductSchema = z.object({
  name: z.string().min(3),
  slug: z.string().min(3),
  brand: z.string().min(1),
  category: z.string().min(1),
  discipline: z.string().max(80).optional(),
  description: z.string().min(20),
  status: z.enum(["draft", "published", "archived"]),
  featured: z.boolean(),
  seoTitle: z.string().max(60),
  seoDescription: z.string().max(160),
  publishAt: z.string().optional(),
  unpublishAt: z.string().optional(),
  variants: z.array(z.object({
    label: z.string().min(1),
    sku: z.string().min(1),
    priceCents: z.coerce.number().int().nonnegative(),
    compareAtPriceCents: z.coerce.number().int().nonnegative().optional(),
    stock: z.coerce.number().int().nonnegative(),
    lengthCm: z.coerce.number().positive().optional(),
  })).min(1),
});

export type AdminProductInput = z.infer<typeof adminProductSchema>;
export type AdminProductFormInput = z.input<typeof adminProductSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const csvImportRowSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(3),
  slug: z.string().min(3),
  brand: z.string().min(1),
  category: z.string().min(1),
  variant: z.string().min(1),
  price_cents: z.coerce.number().int().nonnegative(),
  compare_at_price_cents: z.coerce.number().int().nonnegative().optional(),
  stock: z.coerce.number().int().nonnegative(),
  image_urls: z.string().optional(),
});

export type CsvImportRow = z.infer<typeof csvImportRowSchema>;
