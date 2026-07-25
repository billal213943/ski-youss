"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProductCardDto } from "@/lib/types";
import { discountPercent, formatPrice } from "@/lib/utils";

export function ProductCard({ product, priority = false }: { product: ProductCardDto; priority?: boolean }) {
  const [favorite, setFavorite] = useState(false);
  const discount = discountPercent(product.price, product.compareAtPrice);

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-surface-strong">
        <Link href={`/produit/${product.slug}`} aria-label={`Voir ${product.name}`} className="absolute inset-0 block">
          <Image
            src={product.image}
            alt={`${product.brand} ${product.name}`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#041521]/20 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.badges.map((badge) => <Badge key={badge} tone={badge === "Promo" ? "promo" : badge === "Nouveau" ? "new" : "default"}>{badge}</Badge>)}
          {discount > 0 && <Badge tone="promo">−{discount}%</Badge>}
        </div>
        <button
          onClick={async () => {
            const nextFavorite = !favorite;
            setFavorite(nextFavorite);
            const response = await fetch("/api/wishlist", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ productId: product.id, favorite: nextFavorite }),
            });
            if (!response.ok) {
              setFavorite(!nextFavorite);
              toast.error(response.status === 401 ? "Connectez-vous pour enregistrer vos favoris." : "Favoris indisponibles.");
              return;
            }
            toast.success(nextFavorite ? "Ajouté aux favoris" : "Retiré des favoris");
          }}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 text-[#061927] shadow-sm backdrop-blur transition hover:scale-105"
          aria-label={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Heart className={`size-[18px] ${favorite ? "fill-[#d72e49] text-[#d72e49]" : ""}`} />
        </button>
        <Button asChild variant="light" className="absolute bottom-3 left-3 right-3 translate-y-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Link href={`/produit/${product.slug}`}><Eye className="size-4" /> Voir le produit</Link>
        </Button>
      </div>
      <div className="px-1 pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-muted">{product.brand}</p>
          <div className="flex items-center gap-1 text-xs text-muted"><Star className="size-3.5 fill-warning text-warning" />{product.rating}</div>
        </div>
        <Link href={`/produit/${product.slug}`} className="mt-1.5 block min-h-12 text-[15px] font-semibold leading-5 hover:underline">
          {product.name}
        </Link>
        <p className="mt-1 text-xs text-muted">{product.discipline} · {product.condition}</p>
        <div className="mt-3 flex items-baseline gap-2">
          <strong className="text-lg">{formatPrice(product.price)}</strong>
          {product.compareAtPrice && <span className="text-sm text-muted line-through">{formatPrice(product.compareAtPrice)}</span>}
        </div>
        <p className={`mt-2 text-xs font-semibold ${product.stockStatus === "low" ? "text-warning" : product.stockStatus === "out" ? "text-danger" : "text-success"}`}>
          {product.stockStatus === "low" ? "Plus que quelques pièces" : product.stockStatus === "out" ? "Rupture de stock" : "En stock · Expédié sous 24/48 h"}
        </p>
      </div>
    </article>
  );
}
