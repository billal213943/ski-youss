"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Heart, PackageCheck, ShieldCheck, Star } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProductCardDto } from "@/lib/types";
import { discountPercent, formatPrice } from "@/lib/utils";

export function ProductPurchasePanel({ product }: { product: ProductCardDto }) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const { addItem } = useCart();
  const discount = discountPercent(selectedVariant.price, selectedVariant.compareAtPrice);

  return (
    <div className="lg:sticky lg:top-28 lg:self-start">
      <div className="flex flex-wrap gap-2">
        {product.badges.map((badge) => <Badge key={badge} tone={badge === "Promo" ? "promo" : "new"}>{badge}</Badge>)}
        {product.condition !== "Neuf" && <Badge tone="warning">{product.condition} contrôlé</Badge>}
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.16em] text-muted">{product.brand}</p>
      <h1 className="mt-2 text-balance text-3xl font-semibold leading-tight tracking-[-.045em] sm:text-5xl">{product.name}</h1>
      <div className="mt-4 flex items-center gap-2 text-sm"><div className="flex">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className="size-4 fill-warning text-warning" />)}</div><span className="font-semibold">{product.rating}</span><a href="#avis" className="text-muted underline underline-offset-4">{product.reviewCount} avis</a></div>

      <div className="mt-8 flex items-end gap-3">
        <strong className="text-3xl">{formatPrice(selectedVariant.price)}</strong>
        {selectedVariant.compareAtPrice && <span className="pb-1 text-base text-muted line-through">{formatPrice(selectedVariant.compareAtPrice)}</span>}
        {discount > 0 && <Badge tone="promo" className="mb-1">−{discount}%</Badge>}
      </div>
      <p className="mt-2 text-xs text-muted">Prix TTC. Paiement sécurisé.</p>

      <div className="mt-8">
        <div className="flex items-center justify-between"><p className="text-sm font-bold">{product.category === "Chaussures" || product.category === "Textile" ? "Taille" : "Longueur"}</p><Link href="/guides/tailles" className="text-xs font-semibold underline underline-offset-4">Guide des tailles</Link></div>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.variants.map((variant) => (
            <button key={variant.id} onClick={() => setSelectedVariant(variant)} disabled={variant.stock === 0} className={`min-w-20 rounded-xl border px-4 py-3 text-sm font-semibold transition ${selectedVariant.id === variant.id ? "border-primary bg-primary text-background" : "bg-surface hover:border-accent-strong"} disabled:line-through disabled:opacity-40`}>
              {variant.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-success"><span className="size-2 rounded-full bg-success" />{selectedVariant.stock <= 2 ? `Plus que ${selectedVariant.stock} en stock` : "En stock, prêt à partir"}</div>

      <div className="mt-6 flex gap-3">
        <Button size="lg" className="flex-1" onClick={() => addItem(product, selectedVariant.id)}>Ajouter au panier</Button>
        <Button variant="outline" size="icon" className="size-13" aria-label="Ajouter aux favoris"><Heart className="size-5" /></Button>
      </div>

      <div className="mt-7 divide-y rounded-[22px] border px-5">
        {[{ icon: PackageCheck, title: "Livraison offerte", text: "Dès 100 € en France métropolitaine" }, { icon: ShieldCheck, title: "Achat sans risque", text: "Retours sous 30 jours et matériel garanti" }, { icon: Check, title: "Préparation incluse", text: "Contrôle qualité avant expédition" }].map((item) => (
          <div key={item.title} className="flex items-start gap-3 py-4"><item.icon className="mt-0.5 size-4 text-accent-strong" /><div><p className="text-sm font-semibold">{item.title}</p><p className="mt-0.5 text-xs text-muted">{item.text}</p></div></div>
        ))}
      </div>
    </div>
  );
}
