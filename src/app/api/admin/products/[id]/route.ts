import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function staffContext() {
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) return { demo: true as const };
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Authentification requise.", status: 401 as const };
  const { data: profile } = await admin.from("users").select("role,is_active").eq("id", data.user.id).single();
  if (!profile?.is_active || !["employee", "admin"].includes(profile.role)) {
    return { error: "Droits insuffisants.", status: 403 as const };
  }
  return { admin, user: data.user };
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await staffContext();
  if ("error" in context) return NextResponse.json({ error: context.error }, { status: context.status });
  if ("demo" in context) return NextResponse.json({ ok: true, demo: true });
  const { id } = await params;
  const { error } = await context.admin
    .from("products")
    .update({ status: "archived", archived_at: new Date().toISOString(), unpublish_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await context.admin.from("audit_logs").insert({
    actor_id: context.user.id,
    action: "product.archived",
    entity_type: "product",
    entity_id: id,
  });
  return NextResponse.json({ ok: true });
}

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const context = await staffContext();
  if ("error" in context) return NextResponse.json({ error: context.error }, { status: context.status });
  if ("demo" in context) return NextResponse.json({ id: crypto.randomUUID(), demo: true }, { status: 201 });
  const { id } = await params;
  const { data: source, error: sourceError } = await context.admin
    .from("products")
    .select("*,product_variants(*),product_images(*)")
    .eq("id", id)
    .single();
  if (sourceError || !source) return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });

  const suffix = Date.now().toString(36);
  const { product_variants: variants, product_images: images, id: sourceId, created_at: createdAt, updated_at: updatedAt, search_vector: searchVector, ...productFields } = source;
  void sourceId; void createdAt; void updatedAt; void searchVector;
  const { data: product, error } = await context.admin
    .from("products")
    .insert({ ...productFields, name: `${source.name} — copie`, slug: `${source.slug}-copie-${suffix}`, status: "draft", publish_at: null })
    .select("id")
    .single();
  if (error || !product) return NextResponse.json({ error: error?.message ?? "Duplication impossible." }, { status: 500 });

  const variantIdMap = new Map<string, string>();
  for (const variant of variants ?? []) {
    const { id: variantId, product_id: productId, created_at: variantCreated, updated_at: variantUpdated, ...variantFields } = variant;
    void productId; void variantCreated; void variantUpdated;
    const { data: copy } = await context.admin
      .from("product_variants")
      .insert({ ...variantFields, product_id: product.id, sku: `${variant.sku}-${suffix}` })
      .select("id")
      .single();
    if (copy) variantIdMap.set(variantId, copy.id);
  }
  if (images?.length) {
    await context.admin.from("product_images").insert(images.map((image: {
      variant_id: string | null;
      storage_path: string;
      alt_text: string;
      sort_order: number;
      is_primary: boolean;
      width: number | null;
      height: number | null;
    }) => ({
      product_id: product.id,
      variant_id: image.variant_id ? variantIdMap.get(image.variant_id) ?? null : null,
      storage_path: image.storage_path,
      alt_text: image.alt_text,
      sort_order: image.sort_order,
      is_primary: image.is_primary,
      width: image.width,
      height: image.height,
    })));
  }
  await context.admin.from("audit_logs").insert({
    actor_id: context.user.id,
    action: "product.duplicated",
    entity_type: "product",
    entity_id: product.id,
    before_data: { source_id: id },
  });
  return NextResponse.json({ id: product.id }, { status: 201 });
}
