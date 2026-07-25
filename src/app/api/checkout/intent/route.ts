import { NextResponse } from "next/server";
import { products } from "@/lib/demo-data";
import { checkoutSchema } from "@/lib/schemas";
import { getStripe } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json();
  const customer = checkoutSchema.safeParse(body.customer);
  if (!customer.success || !Array.isArray(body.lines) || body.lines.length === 0) {
    return NextResponse.json({ error: "Commande invalide." }, { status: 400 });
  }

  const lines = body.lines as { productId: string; variantId: string; quantity: number }[];
  if (lines.some((line) => !line.variantId || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 10)) {
    return NextResponse.json({ error: "Quantité invalide." }, { status: 400 });
  }

  const stripe = getStripe();
  const admin = createSupabaseAdminClient();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const productionLines = lines.every((line) => uuidPattern.test(line.variantId));

  if (stripe && admin && productionLines) {
    const authClient = await createSupabaseServerClient();
    const { data: authData } = authClient ? await authClient.auth.getUser() : { data: { user: null } };
    const { data: orderRows, error: reserveError } = await admin.rpc("create_pending_order", {
      p_user_id: authData.user?.id ?? null,
      p_guest_email: customer.data.email,
      p_shipping_address: customer.data,
      p_lines: lines.map((line) => ({ variant_id: line.variantId, quantity: line.quantity })),
    });
    const order = Array.isArray(orderRows) ? orderRows[0] : null;
    if (reserveError || !order) {
      return NextResponse.json({ error: "Un article n’est plus disponible. Actualisez votre panier." }, { status: 409 });
    }

    try {
      const intent = await stripe.paymentIntents.create({
        amount: Number(order.total_cents),
        currency: "eur",
        automatic_payment_methods: { enabled: true },
        receipt_email: customer.data.email,
        metadata: {
          order_id: String(order.order_id),
          order_number: String(order.order_number),
          reservation_expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        },
      });
      const { error: updateError } = await admin
        .from("orders")
        .update({ stripe_payment_intent_id: intent.id })
        .eq("id", order.order_id);
      if (updateError) throw updateError;
      return NextResponse.json({ clientSecret: intent.client_secret });
    } catch {
      await admin.rpc("release_order_by_id", { p_order_id: order.order_id });
      return NextResponse.json({ error: "Le paiement ne peut pas être initialisé." }, { status: 502 });
    }
  }

  let subtotal = 0;
  for (const line of lines) {
    const product = products.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    if (!variant || line.quantity < 1 || line.quantity > variant.stock) {
      return NextResponse.json({ error: "Un article n’est plus disponible dans la quantité demandée." }, { status: 409 });
    }
    subtotal += variant.price * line.quantity;
  }
  const total = subtotal + (subtotal >= 10000 ? 0 : 790);
  if (!stripe) return NextResponse.json({ demo: true, amount: total });

  const intent = await stripe.paymentIntents.create({
    amount: total,
    currency: "eur",
    automatic_payment_methods: { enabled: true },
    receipt_email: customer.data.email,
    metadata: {
      customer_email: customer.data.email,
      reservation_expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    },
  });
  return NextResponse.json({ clientSecret: intent.client_secret });
}
