import { NextResponse } from "next/server";
import { adminProductSchema } from "@/lib/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const parsed = adminProductSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Produit invalide.", details: parsed.error.flatten() }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) return NextResponse.json({ id: crypto.randomUUID(), demo: true }, { status: 201 });

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  const { data: profile } = await admin.from("users").select("role,is_active").eq("id", authData.user.id).single();
  if (!profile?.is_active || !["employee", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Droits insuffisants." }, { status: 403 });
  }

  const { data: brand, error: brandError } = await admin
    .from("brands")
    .upsert({ name: parsed.data.brand, slug: slugify(parsed.data.brand), is_active: true }, { onConflict: "slug" })
    .select("id")
    .single();
  const { data: category, error: categoryError } = await admin
    .from("categories")
    .upsert({ name: parsed.data.category, slug: slugify(parsed.data.category), is_active: true }, { onConflict: "slug" })
    .select("id")
    .single();
  if (brandError || categoryError || !brand || !category) {
    return NextResponse.json({ error: "Marque ou catégorie invalide." }, { status: 500 });
  }

  const { data: product, error } = await admin
    .from("products")
    .insert({
      brand_id: brand.id,
      category_id: category.id,
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      discipline: parsed.data.discipline || null,
      status: parsed.data.status,
      featured: parsed.data.featured,
      seo_title: parsed.data.seoTitle,
      seo_description: parsed.data.seoDescription,
      publish_at: parsed.data.publishAt || (parsed.data.status === "published" ? new Date().toISOString() : null),
      unpublish_at: parsed.data.unpublishAt || null,
      archived_at: parsed.data.status === "archived" ? new Date().toISOString() : null,
    })
    .select("id")
    .single();
  if (error || !product) return NextResponse.json({ error: error?.message ?? "Création impossible." }, { status: 500 });

  const { error: variantsError } = await admin.from("product_variants").insert(
    parsed.data.variants.map((variant, index) => ({
      product_id: product.id,
      sku: variant.sku,
      label: variant.label,
      size_label: variant.label,
      length_cm: variant.lengthCm ?? null,
      price_cents: variant.priceCents,
      compare_at_price_cents: variant.compareAtPriceCents || null,
      stock: variant.stock,
      sort_order: index,
    })),
  );
  if (variantsError) {
    await admin.from("products").delete().eq("id", product.id);
    return NextResponse.json({ error: variantsError.message }, { status: 500 });
  }

  await admin.from("audit_logs").insert({
    actor_id: authData.user.id,
    action: "product.created",
    entity_type: "product",
    entity_id: product.id,
    after_data: parsed.data,
  });
  return NextResponse.json({ id: product.id }, { status: 201 });
}
