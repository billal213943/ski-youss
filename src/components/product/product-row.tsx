import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { getCatalogProducts } from "@/lib/catalog-repository";

export async function ProductRow({
  title,
  eyebrow,
  mode = "new",
}: {
  title: string;
  eyebrow: string;
  mode?: "new" | "promo";
}) {
  const products = await getCatalogProducts();
  const selected = products.filter((product) => mode === "promo" ? product.compareAtPrice : product.badges.includes("Nouveau")).slice(0, 4);
  return (
    <section className="section-space">
      <div className="container-shell">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-accent-strong">{eyebrow}</p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-.04em] sm:text-5xl">{title}</h2>
          </div>
          <Link href={mode === "promo" ? "/promotions" : "/catalogue?sort=newest"} className="hidden items-center gap-2 text-sm font-semibold hover:underline sm:flex">
            Tout voir <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-6">
          {selected.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 2} />)}
        </div>
      </div>
    </section>
  );
}
