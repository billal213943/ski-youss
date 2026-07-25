import { NextResponse } from "next/server";
import { csvImportRowSchema, type CsvImportRow } from "@/lib/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const body = (await request.json()) as { rows?: unknown[] };
  if (!Array.isArray(body.rows) || body.rows.length === 0 || body.rows.length > 5000) {
    return NextResponse.json({ error: "Le fichier doit contenir entre 1 et 5 000 lignes." }, { status: 400 });
  }

  const validRows: CsvImportRow[] = [];
  const invalid: { line: number; error: string }[] = [];
  body.rows.forEach((row, index) => {
    const result = csvImportRowSchema.safeParse(row);
    if (result.success) validRows.push(result.data);
    else invalid.push({ line: index + 2, error: result.error.issues.map((issue) => issue.message).join(", ") });
  });
  if (invalid.length) {
    return NextResponse.json({ error: "Certaines lignes sont invalides.", rows: invalid }, { status: 422 });
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) {
    return NextResponse.json({ imported: validRows.length, products: new Set(validRows.map((row) => row.slug)).size, demo: true });
  }

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  const { data: profile } = await admin.from("users").select("role,is_active").eq("id", authData.user.id).single();
  if (!profile?.is_active || !["employee", "admin"].includes(profile.role)) {
    return NextResponse.json({ error: "Droits insuffisants." }, { status: 403 });
  }

  const groups = new Map<string, CsvImportRow[]>();
  for (const row of validRows) groups.set(row.slug, [...(groups.get(row.slug) ?? []), row]);

  const failures: { slug: string; error: string }[] = [];
  let imported = 0;
  for (const [slug, rows] of groups) {
    const first = rows[0];
    const { data: brand, error: brandError } = await admin
      .from("brands")
      .upsert({ name: first.brand, slug: slugify(first.brand), is_active: true }, { onConflict: "slug" })
      .select("id")
      .single();
    const { data: category, error: categoryError } = await admin
      .from("categories")
      .upsert({ name: first.category, slug: slugify(first.category), is_active: true }, { onConflict: "slug" })
      .select("id")
      .single();
    if (brandError || categoryError || !brand || !category) {
      failures.push({ slug, error: "Marque ou catégorie invalide." });
      continue;
    }

    const { data: product, error: productError } = await admin
      .from("products")
      .upsert({
        name: first.name,
        slug,
        brand_id: brand.id,
        category_id: category.id,
        description: `Fiche ${first.name} importée depuis le catalogue CSV.`,
        status: "draft",
      }, { onConflict: "slug" })
      .select("id")
      .single();
    if (productError || !product) {
      failures.push({ slug, error: productError?.message ?? "Produit impossible à créer." });
      continue;
    }

    const { error: variantError } = await admin.from("product_variants").upsert(
      rows.map((row, index) => ({
        product_id: product.id,
        sku: row.sku,
        label: row.variant,
        size_label: row.variant,
        price_cents: row.price_cents,
        compare_at_price_cents: row.compare_at_price_cents || null,
        stock: row.stock,
        sort_order: index,
        is_active: true,
      })),
      { onConflict: "sku" },
    );
    if (variantError) failures.push({ slug, error: variantError.message });
    else imported += rows.length;
  }

  await admin.from("audit_logs").insert({
    actor_id: authData.user.id,
    action: "products.csv_imported",
    entity_type: "product",
    after_data: { imported, failures },
  });

  return NextResponse.json(
    { imported, products: groups.size - failures.length, failures },
    { status: failures.length ? 207 : 200 },
  );
}
