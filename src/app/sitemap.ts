import type { MetadataRoute } from "next";
import { getCatalogProducts } from "@/lib/catalog-repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const products = await getCatalogProducts();
  const staticRoutes = ["", "/catalogue", "/promotions", "/informations/livraison", "/informations/retours", "/informations/cgv", "/informations/confidentialite", "/informations/mentions-legales"];
  return [
    ...staticRoutes.map((route, index) => ({ url: `${base}${route}`, lastModified: new Date(), changeFrequency: index === 0 ? "daily" as const : "weekly" as const, priority: index === 0 ? 1 : 0.7 })),
    ...products.map((product) => ({ url: `${base}/produit/${product.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
