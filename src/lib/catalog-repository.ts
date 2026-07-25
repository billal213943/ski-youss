import { cache } from "react";
import { products as demoProducts } from "@/lib/demo-data";
import type { ProductCardDto, ProductCategory, ProductVariantDto } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Row = Record<string, unknown>;

function relatedName(value: unknown, fallback: string) {
  if (Array.isArray(value)) return String((value[0] as Row | undefined)?.name ?? fallback);
  if (value && typeof value === "object") return String((value as Row).name ?? fallback);
  return fallback;
}

function mapCondition(value: unknown): ProductCardDto["condition"] {
  if (value === "used") return "Occasion";
  if (value === "test") return "Test";
  return "Neuf";
}

function publicImageUrl(supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>, path: string) {
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) return path;
  return supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
}

export const getCatalogProducts = cache(async (): Promise<ProductCardDto[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoProducts;
  const { data, error } = await supabase
    .from("products")
    .select(`
      id, slug, name, description, advice, condition, gender, discipline, level,
      model_year, color, waist_mm, radius_m, bindings_included, popularity_score,
      brands(name), categories(name),
      product_variants(id, sku, label, length_cm, price_cents, compare_at_price_cents, stock, weight_grams, is_active, sort_order),
      product_images(storage_path, sort_order, is_primary),
      reviews(rating, status)
    `)
    .eq("status", "published")
    .order("popularity_score", { ascending: false });

  if (error || !data?.length) return demoProducts;

  return (data as unknown as Row[]).flatMap((row) => {
    const rawVariants = Array.isArray(row.product_variants) ? (row.product_variants as Row[]) : [];
    const variants: ProductVariantDto[] = rawVariants
      .filter((variant) => variant.is_active !== false)
      .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
      .map((variant) => ({
        id: String(variant.id),
        sku: String(variant.sku),
        label: String(variant.label),
        length: variant.length_cm == null ? undefined : Number(variant.length_cm),
        price: Number(variant.price_cents),
        compareAtPrice: variant.compare_at_price_cents == null ? undefined : Number(variant.compare_at_price_cents),
        stock: Number(variant.stock),
        weightGrams: variant.weight_grams == null ? undefined : Number(variant.weight_grams),
      }));
    if (!variants.length) return [];

    const rawImages = Array.isArray(row.product_images) ? (row.product_images as Row[]) : [];
    const images = rawImages
      .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
      .map((image) => publicImageUrl(supabase, String(image.storage_path)));
    const fallbackImage = "/hero-landing.png";
    const reviews = Array.isArray(row.reviews)
      ? (row.reviews as Row[]).filter((review) => review.status === "published")
      : [];
    const price = Math.min(...variants.map((variant) => variant.price));
    const compareAtPrice = variants
      .map((variant) => variant.compareAtPrice)
      .filter((value): value is number => typeof value === "number")
      .sort((a, b) => a - b)[0];
    const totalStock = variants.reduce((sum, variant) => sum + variant.stock, 0);
    const year = Number(row.model_year ?? new Date().getFullYear());

    return [{
      id: String(row.id),
      slug: String(row.slug),
      name: String(row.name),
      brand: relatedName(row.brands, "Marque"),
      category: relatedName(row.categories, "Accessoires") as ProductCategory,
      discipline: String(row.discipline ?? "All Mountain"),
      gender: String(row.gender ?? "Mixte"),
      level: String(row.level ?? "Tous niveaux"),
      year,
      waist: row.waist_mm == null ? undefined : Number(row.waist_mm),
      radius: row.radius_m == null ? undefined : Number(row.radius_m),
      color: String(row.color ?? "Noir"),
      condition: mapCondition(row.condition),
      bindingsIncluded: Boolean(row.bindings_included),
      price,
      compareAtPrice,
      image: images[0] ?? fallbackImage,
      images: images.length ? images : [fallbackImage],
      badges: [
        ...(compareAtPrice ? ["Promo" as const] : []),
        ...(year >= new Date().getFullYear() ? ["Nouveau" as const] : []),
      ],
      stockStatus: totalStock === 0 ? "out" as const : totalStock <= 3 ? "low" as const : "available" as const,
      rating: reviews.length ? Math.round((reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length) * 10) / 10 : 5,
      reviewCount: reviews.length,
      popularity: Number(row.popularity_score ?? 0),
      variants,
      description: String(row.description ?? ""),
      advice: String(row.advice ?? "Notre équipe peut confirmer votre choix avant la commande."),
    }];
  });
});

export async function getCatalogProduct(slug: string) {
  return (await getCatalogProducts()).find((product) => product.slug === slug);
}

export async function getWishlistProducts() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoProducts.slice(0, 4);
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return [];
  const { data } = await supabase.from("wishlist").select("product_id").eq("user_id", authData.user.id);
  const ids = new Set((data ?? []).map((row) => row.product_id));
  return (await getCatalogProducts()).filter((product) => ids.has(product.id));
}
