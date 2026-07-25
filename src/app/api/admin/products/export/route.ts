import { getCatalogProducts } from "@/lib/catalog-repository";

function csvCell(value: string | number | undefined) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  const products = await getCatalogProducts();
  const header = ["sku", "name", "slug", "brand", "category", "variant", "price_cents", "compare_at_price_cents", "stock", "image_urls"];
  const rows = products.flatMap((product) =>
    product.variants.map((variant) => [
      variant.sku,
      product.name,
      product.slug,
      product.brand,
      product.category,
      variant.label,
      variant.price,
      variant.compareAtPrice,
      variant.stock,
      product.images.join("|"),
    ]),
  );
  const body = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  return new Response(`\uFEFF${body}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="ski-discount-produits.csv"',
    },
  });
}
