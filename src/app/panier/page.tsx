"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { detailedLines, subtotal, shipping, total, updateQuantity, removeItem } = useCart();

  return (
    <div className="container-shell min-h-[65vh] py-10 sm:py-16">
      <Link href="/catalogue" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4" /> Continuer mes achats</Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Votre panier.</h1>
      {detailedLines.length === 0 ? (
        <div className="mt-12 grid min-h-80 place-items-center rounded-[28px] border bg-surface text-center">
          <div><p className="text-xl font-bold">Il attend votre prochaine aventure.</p><p className="mt-2 text-sm text-muted">Votre panier est vide pour le moment.</p><Button asChild className="mt-6"><Link href="/catalogue">Explorer le catalogue</Link></Button></div>
        </div>
      ) : (
        <div className="mt-10 grid items-start gap-9 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {detailedLines.map((line) => (
              <article key={`${line.productId}-${line.variantId}`} className="flex gap-4 rounded-[24px] border bg-surface p-4 sm:gap-6 sm:p-5">
                <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-surface-strong sm:size-36"><Image src={line.product.image} alt="" fill sizes="144px" className="object-cover" /></div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="text-[11px] font-bold uppercase tracking-wider text-muted">{line.product.brand}</p><Link href={`/produit/${line.product.slug}`} className="mt-1 line-clamp-2 font-semibold hover:underline">{line.product.name}</Link><p className="mt-2 text-xs text-muted">{line.variant.label} · Réf. {line.variant.sku}</p></div>
                    <button onClick={() => removeItem(line.productId, line.variantId)} aria-label="Supprimer" className="text-muted hover:text-danger"><Trash2 className="size-4" /></button>
                  </div>
                  <div className="mt-auto flex items-end justify-between pt-4">
                    <div className="flex items-center rounded-full border">
                      <button onClick={() => updateQuantity(line.productId, line.variantId, line.quantity - 1)} className="grid size-9 place-items-center" aria-label="Diminuer"><Minus className="size-3.5" /></button>
                      <span className="w-7 text-center text-sm font-semibold">{line.quantity}</span>
                      <button onClick={() => updateQuantity(line.productId, line.variantId, line.quantity + 1)} className="grid size-9 place-items-center" aria-label="Augmenter"><Plus className="size-3.5" /></button>
                    </div>
                    <strong>{formatPrice(line.variant.price * line.quantity)}</strong>
                  </div>
                </div>
              </article>
            ))}
            <div className="flex items-center gap-3 rounded-[20px] bg-success/8 p-4 text-sm"><Check className="size-5 text-success" /><span><strong>Livraison offerte.</strong> Votre commande dépasse 100 €.</span></div>
          </div>
          <aside className="sticky top-28 rounded-[26px] border bg-surface p-6 card-shadow">
            <h2 className="text-xl font-bold">Récapitulatif</h2>
            <div className="mt-5 flex gap-2"><Input placeholder="Code promotionnel" /><Button variant="outline">Appliquer</Button></div>
            <div className="mt-6 space-y-3 border-y py-5 text-sm">
              <div className="flex justify-between"><span className="text-muted">Sous-total</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Livraison</span><span className="font-semibold text-success">{shipping ? formatPrice(shipping) : "Offerte"}</span></div>
              <div className="flex justify-between"><span className="text-muted">TVA incluse</span><span>{formatPrice(Math.round(total * 0.2 / 1.2))}</span></div>
            </div>
            <div className="flex justify-between py-5 text-xl font-bold"><span>Total</span><span>{formatPrice(total)}</span></div>
            <Button asChild size="lg" className="w-full"><Link href="/checkout">Passer au paiement</Link></Button>
            <div className="mt-5 grid grid-cols-2 gap-3 text-[11px] text-muted">
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-4" /> Paiement sécurisé</span>
              <span className="flex items-center gap-1.5"><Truck className="size-4" /> Suivi de livraison</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
