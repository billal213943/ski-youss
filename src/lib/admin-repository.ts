import { cache } from "react";
import { orders as demoOrders } from "@/lib/demo-data";
import type { OrderDto } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type Row = Record<string, unknown>;

function customerName(value: unknown, fallback: string) {
  const profile = Array.isArray(value) ? value[0] : value;
  if (!profile || typeof profile !== "object") return fallback;
  const row = profile as Row;
  return String(row.full_name || row.email || fallback);
}

function statusLabel(status: unknown): OrderDto["status"] {
  if (status === "shipped") return "Expédiée";
  if (status === "delivered") return "Livrée";
  if (status === "cancelled" || status === "refunded") return "Annulée";
  return "À préparer";
}

export const getAdminOrders = cache(async (): Promise<OrderDto[]> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoOrders;
  const { data, error } = await supabase
    .from("orders")
    .select("id,number,guest_email,status,total_cents,created_at,users(full_name,email),order_items(id)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !data) return demoOrders;
  return (data as unknown as Row[]).map((order) => {
    const status = String(order.status);
    return {
      id: String(order.id),
      number: String(order.number),
      customer: customerName(order.users, String(order.guest_email ?? "Client invité")),
      total: Number(order.total_cents),
      status: statusLabel(status),
      paymentStatus: status === "pending_payment" ? "En attente" : status === "refunded" ? "Remboursée" : "Payée",
      createdAt: new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(String(order.created_at))),
      itemCount: Array.isArray(order.order_items) ? order.order_items.length : 0,
    };
  });
});
