import { NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/catalog-repository";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(24, Math.max(1, Number(searchParams.get("pageSize") ?? 12)));
  const products = await getCatalogProducts();
  const filtered = products.filter((product) => !q || `${product.brand} ${product.name} ${product.category} ${product.discipline}`.toLowerCase().includes(q));
  const start = (page - 1) * pageSize;
  return NextResponse.json({ items: filtered.slice(start, start + pageSize), total: filtered.length, page, pageSize });
}
