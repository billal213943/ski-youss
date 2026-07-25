import type { Metadata } from "next";
import { CatalogClient } from "@/components/catalog/catalog-client";
import { getCatalogProducts } from "@/lib/catalog-repository";

export const metadata: Metadata = {
  title: "Catalogue ski, snowboard et montagne",
  description: "Filtrez notre sélection par marque, pratique, niveau, taille, prix et disponibilité.",
  alternates: { canonical: "/catalogue" },
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialQuery = typeof params.q === "string" ? params.q : "";
  const initialCategories =
    typeof params.categories === "string"
      ? params.categories.split(",").filter(Boolean)
      : Array.isArray(params.categories)
        ? params.categories
        : [];

  return <CatalogClient initialProducts={await getCatalogProducts()} initialQuery={initialQuery} initialCategories={initialCategories} />;
}
