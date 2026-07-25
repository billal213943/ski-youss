import Image from "next/image";
import Link from "next/link";
import { Download, FileUp, Plus, Search } from "lucide-react";
import { ProductActions } from "@/components/admin/product-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCatalogProducts } from "@/lib/catalog-repository";
import { formatPrice } from "@/lib/utils";

export default async function AdminProductsPage() {
  const products = await getCatalogProducts();
  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow text-accent-strong">Catalogue</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Produits</h1><p className="mt-2 text-sm text-muted">{products.length} produits · {products.reduce((sum, product) => sum + product.variants.reduce((value, variant) => value + variant.stock, 0), 0)} unités en stock</p></div><div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link href="/admin/produits/import"><FileUp className="size-4" /> Importer CSV</Link></Button><Button asChild variant="outline"><Link href="/api/admin/products/export"><Download className="size-4" /> Exporter</Link></Button><Button asChild><Link href="/admin/produits/nouveau"><Plus className="size-4" /> Nouveau produit</Link></Button></div></div>
      <div className="mt-8 flex flex-col gap-3 rounded-[20px] border bg-surface p-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" /><Input placeholder="Nom, référence ou marque…" className="border-0 bg-surface-strong pl-11 shadow-none" /></div><select className="h-11 rounded-xl border bg-surface px-4 text-sm"><option>Toutes les catégories</option><option>Ski</option><option>Snowboard</option></select><select className="h-11 rounded-xl border bg-surface px-4 text-sm"><option>Tous les statuts</option><option>Publié</option><option>Brouillon</option></select></div>
      <div className="mt-5 overflow-hidden rounded-[24px] border bg-surface"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="border-b bg-surface-strong/60 text-xs text-muted"><tr><th className="px-5 py-4 font-medium">Produit</th><th className="px-4 py-4 font-medium">Référence</th><th className="px-4 py-4 font-medium">Prix</th><th className="px-4 py-4 font-medium">Stock</th><th className="px-4 py-4 font-medium">Statut</th><th className="px-5 py-4 text-right font-medium">Actions</th></tr></thead><tbody className="divide-y">{products.map((product) => { const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0); return <tr key={product.id} className="hover:bg-surface-strong/35"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="relative size-12 overflow-hidden rounded-xl"><Image src={product.image} alt="" fill sizes="48px" className="object-cover" /></div><div><p className="max-w-xs truncate font-semibold">{product.name}</p><p className="mt-1 text-xs text-muted">{product.brand} · {product.category}</p></div></div></td><td className="px-4 py-4 font-mono text-xs">{product.variants[0].sku}</td><td className="px-4 py-4 font-semibold">{formatPrice(product.price)}</td><td className="px-4 py-4"><span className={stock <= 2 ? "font-semibold text-warning" : ""}>{stock}</span></td><td className="px-4 py-4"><Badge tone="success">Publié</Badge></td><td className="px-5 py-4"><ProductActions productId={product.id} /></td></tr>; })}</tbody></table></div></div>
    </div>
  );
}
