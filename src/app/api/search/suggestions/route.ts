import { NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/catalog-repository";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim().toLowerCase() ?? "";
  if (q.length < 2) return NextResponse.json({ suggestions: [] });
  const products = await getCatalogProducts();
  const suggestions = products
    .filter((product) => `${product.brand} ${product.name} ${product.category}`.toLowerCase().includes(q))
    .slice(0, 6)
    .map(({ id, slug, name, brand, image, price }) => ({ id, slug, name, brand, image, price }));
  return NextResponse.json({ suggestions });
}
