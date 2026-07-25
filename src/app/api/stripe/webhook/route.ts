import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getResend } from "@/lib/resend";
import { getStripe } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: "Webhook non configuré." }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Signature manquante." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (supabase && event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const { error: finalizeError } = await supabase.rpc("finalize_paid_order", { p_payment_intent_id: intent.id });
    if (finalizeError) return NextResponse.json({ error: "Finalisation impossible." }, { status: 500 });

    const { data: order } = await supabase
      .from("orders")
      .select("id,number,guest_email,total_cents,confirmation_email_sent_at,users(email),order_items(product_name,variant_label,quantity,total_cents)")
      .eq("stripe_payment_intent_id", intent.id)
      .single();
    const userRelation = order?.users as unknown as { email?: string } | null;
    const recipient = order?.guest_email ?? userRelation?.email;
    const resend = getResend();
    if (order && recipient && resend && !order.confirmation_email_sent_at) {
      const { data: claimed } = await supabase
        .from("orders")
        .update({ confirmation_email_sent_at: new Date().toISOString() })
        .eq("id", order.id)
        .is("confirmation_email_sent_at", null)
        .select("id")
        .maybeSingle();
      if (claimed) {
        const items = (order.order_items as { product_name: string; variant_label: string; quantity: number; total_cents: number }[])
          .map((item) => `<li>${item.product_name} — ${item.variant_label} × ${item.quantity} : ${(item.total_cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</li>`)
          .join("");
        const { error: emailError } = await resend.emails.send({
          from: process.env.EMAIL_FROM ?? "Ski Discount France <onboarding@resend.dev>",
          to: recipient,
          subject: `Commande ${order.number} confirmée`,
          html: `<div style="font-family:Arial,sans-serif;color:#061927"><h1>Votre commande est confirmée.</h1><p>Merci pour votre confiance. Nous préparons votre équipement avec soin.</p><ul>${items}</ul><p><strong>Total : ${(order.total_cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</strong></p></div>`,
        });
        if (emailError) {
          await supabase.from("orders").update({ confirmation_email_sent_at: null }).eq("id", order.id);
        }
      }
    }
  }
  if (supabase && (event.type === "payment_intent.canceled" || event.type === "payment_intent.payment_failed")) {
    const intent = event.data.object;
    await supabase.rpc("release_order_reservation", { p_payment_intent_id: intent.id });
  }
  return NextResponse.json({ received: true });
}
