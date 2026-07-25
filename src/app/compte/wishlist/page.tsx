import { ProductCard } from "@/components/product/product-card";
import { getWishlistProducts } from "@/lib/catalog-repository";

export default async function WishlistPage() {
  const products = await getWishlistProducts();
  return (
    <div className="container-shell py-12 sm:py-16">
      <p className="eyebrow text-accent-strong">Votre sélection</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Mes favoris.</h1>
      {products.length ? <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-6">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="mt-10 rounded-[24px] border bg-surface p-10 text-center text-sm text-muted">Vous n’avez pas encore enregistré de produit.</div>}
    </div>
  );
}
