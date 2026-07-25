"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const { detailedLines, itemCount, subtotal, shipping, total, updateQuantity, removeItem } = useCart();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Panier, ${itemCount} article(s)`}>
          <ShoppingBag className="size-[19px]" />
          {itemCount > 0 && (
            <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-accent text-[10px] font-bold text-[#041b2b]">
              {itemCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent title={`Votre panier (${itemCount})`} className="p-5 sm:p-7">
        {detailedLines.length === 0 ? (
          <div className="grid flex-1 place-items-center text-center">
            <div>
              <div className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-surface-strong">
                <ShoppingBag className="size-6 text-muted" />
              </div>
              <p className="font-bold">Votre panier est vide</p>
              <p className="mt-2 max-w-xs text-sm text-muted">Trouvez l’équipement qui vous donnera envie de retourner en montagne.</p>
              <Button asChild className="mt-6">
                <Link href="/catalogue">Découvrir le catalogue</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="thin-scrollbar -mr-2 flex-1 space-y-5 overflow-y-auto pr-2">
              {detailedLines.map((line) => (
                <div key={`${line.productId}-${line.variantId}`} className="flex gap-4 border-b pb-5">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-surface-strong">
                    <Image src={line.product.image} alt="" fill className="object-cover" sizes="96px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">{line.product.brand}</p>
                    <Link href={`/produit/${line.product.slug}`} className="mt-1 line-clamp-2 text-sm font-semibold hover:underline">
                      {line.product.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted">{line.variant.label}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border">
                        <button className="grid size-8 place-items-center" onClick={() => updateQuantity(line.productId, line.variantId, line.quantity - 1)} aria-label="Diminuer la quantité">
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold">{line.quantity}</span>
                        <button className="grid size-8 place-items-center" onClick={() => updateQuantity(line.productId, line.variantId, line.quantity + 1)} aria-label="Augmenter la quantité">
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <strong className="text-sm">{formatPrice(line.variant.price * line.quantity)}</strong>
                        <button onClick={() => removeItem(line.productId, line.variantId)} aria-label="Supprimer l’article" className="text-muted hover:text-danger">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-3 border-t pt-5">
              <div className="flex justify-between text-sm"><span className="text-muted">Sous-total</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted">Livraison</span><span>{shipping ? formatPrice(shipping) : "Offerte"}</span></div>
              <div className="flex justify-between border-t pt-3 text-lg font-bold"><span>Total</span><span>{formatPrice(total)}</span></div>
              <Button asChild className="mt-2 w-full" size="lg"><Link href="/panier">Voir le panier</Link></Button>
              <Button asChild className="w-full" variant="outline"><Link href="/checkout">Commander</Link></Button>
              <p className="text-center text-[11px] text-muted">Paiement sécurisé · Retours sous 30 jours</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
