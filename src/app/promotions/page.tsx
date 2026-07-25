import type { Metadata } from "next";
import { ProductCard } from "@/components/product/product-card";
import { getCatalogProducts } from "@/lib/catalog-repository";

export const metadata: Metadata = { title: "Promotions", description: "Les meilleures offres ski et montagne du moment." };

export default async function PromotionsPage() {
  const products = await getCatalogProducts();
  const sale = products.filter((product) => product.compareAtPrice);
  return (
    <div className="container-shell py-12 sm:py-16">
      <div className="rounded-[34px] bg-[#9f1933] px-6 py-12 text-white sm:px-12 sm:py-16">
        <p className="eyebrow text-white/70">Prix givrés</p><h1 className="mt-4 max-w-3xl text-balance text-4xl font-semibold tracking-[-.05em] sm:text-7xl">Le bon équipement n’attend pas la fin de saison.</h1><p className="mt-5 max-w-xl text-white/72">Profitez de remises immédiates sur une sélection de matériel premium, dans la limite des stocks disponibles.</p>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
        {sale.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 4} />)}
      </div>
    </div>
  );
}
