"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkoutSchema, type CheckoutInput } from "@/lib/schemas";
import { formatPrice } from "@/lib/utils";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function StripePayment({ total }: { total: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  async function pay() {
    if (!stripe || !elements) return;
    setLoading(true);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/checkout/succes` },
    });
    if (error) toast.error(error.message ?? "Le paiement n’a pas pu être confirmé.");
    setLoading(false);
  }

  return (
    <div>
      <PaymentElement />
      <Button onClick={pay} disabled={!stripe || loading} className="mt-6 w-full" size="lg">
        <LockKeyhole className="size-4" /> {loading ? "Validation…" : `Payer ${formatPrice(total)}`}
      </Button>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, subtotal, shipping, total, clear } = useCart();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const form = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { country: "FR", email: "", firstName: "", lastName: "", address: "", postalCode: "", city: "", promoCode: "" },
  });

  async function continueToPayment(values: CheckoutInput) {
    setLoading(true);
    const response = await fetch("/api/checkout/intent", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ customer: values, lines }),
    });
    const payload = (await response.json()) as { clientSecret?: string; demo?: boolean; error?: string };
    setLoading(false);
    if (!response.ok) return toast.error(payload.error ?? "Impossible de préparer le paiement.");
    if (payload.demo) {
      clear();
      router.push("/checkout/succes?demo=1");
      return;
    }
    if (payload.clientSecret) setClientSecret(payload.clientSecret);
  }

  if (!lines.length && !clientSecret) {
    return <div className="container-shell grid min-h-[60vh] place-items-center text-center"><div><h1 className="text-3xl font-bold">Votre panier est vide</h1><Button asChild className="mt-6"><Link href="/catalogue">Retour au catalogue</Link></Button></div></div>;
  }

  return (
    <div className="container-shell py-10 sm:py-16">
      <Link href="/panier" className="inline-flex items-center gap-2 text-sm font-semibold text-muted"><ArrowLeft className="size-4" /> Retour au panier</Link>
      <div className="mt-7 grid items-start gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="eyebrow text-accent-strong">Paiement sécurisé</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">Dernière étape.</h1>
          {!clientSecret ? (
            <form onSubmit={form.handleSubmit(continueToPayment)} className="mt-9 space-y-7">
              <section className="rounded-[26px] border bg-surface p-6">
                <h2 className="text-lg font-bold">Vos coordonnées</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="sm:col-span-2"><span className="mb-2 block text-xs font-semibold">E-mail</span><Input type="email" {...form.register("email")} />{form.formState.errors.email && <span className="mt-1 block text-xs text-danger">Adresse e-mail invalide.</span>}</label>
                  <label><span className="mb-2 block text-xs font-semibold">Prénom</span><Input {...form.register("firstName")} /></label>
                  <label><span className="mb-2 block text-xs font-semibold">Nom</span><Input {...form.register("lastName")} /></label>
                </div>
              </section>
              <section className="rounded-[26px] border bg-surface p-6">
                <h2 className="text-lg font-bold">Adresse de livraison</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-[130px_1fr]">
                  <label className="sm:col-span-2"><span className="mb-2 block text-xs font-semibold">Adresse</span><Input {...form.register("address")} /></label>
                  <label><span className="mb-2 block text-xs font-semibold">Code postal</span><Input inputMode="numeric" {...form.register("postalCode")} /></label>
                  <label><span className="mb-2 block text-xs font-semibold">Ville</span><Input {...form.register("city")} /></label>
                </div>
              </section>
              <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">{loading ? "Préparation…" : "Continuer vers le paiement"}</Button>
            </form>
          ) : stripePromise ? (
            <div className="mt-9 rounded-[26px] border bg-surface p-6">
              <h2 className="mb-6 text-lg font-bold">Carte bancaire</h2>
              <Elements stripe={stripePromise} options={{ clientSecret, locale: "fr", appearance: { theme: "stripe", variables: { borderRadius: "12px", colorPrimary: "#0a304d" } } }}>
                <StripePayment total={total} />
              </Elements>
            </div>
          ) : null}
        </div>
        <aside className="sticky top-28 rounded-[26px] bg-[#071d2d] p-6 text-white">
          <h2 className="text-lg font-bold">Votre commande</h2>
          <div className="mt-5 space-y-3 border-y border-white/12 py-5 text-sm"><div className="flex justify-between"><span className="text-white/60">Articles</span><span>{formatPrice(subtotal)}</span></div><div className="flex justify-between"><span className="text-white/60">Livraison</span><span>{shipping ? formatPrice(shipping) : "Offerte"}</span></div></div>
          <div className="flex justify-between py-5 text-xl font-bold"><span>Total</span><span>{formatPrice(total)}</span></div>
          <div className="space-y-3 text-xs text-white/58"><p className="flex items-center gap-2"><ShieldCheck className="size-4 text-accent" /> Paiement chiffré par Stripe</p><p className="flex items-center gap-2"><LockKeyhole className="size-4 text-accent" /> Vos coordonnées restent protégées</p></div>
        </aside>
      </div>
    </div>
  );
}
