import { Badge } from "@/components/ui/badge";
import { getAdminOrders } from "@/lib/admin-repository";
import { formatPrice } from "@/lib/utils";

export default async function OrdersPage() {
  const orders = await getAdminOrders();
  return (
    <div className="container-shell py-12 sm:py-16">
      <p className="eyebrow text-accent-strong">Historique</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Mes commandes.</h1>
      <div className="mt-9 space-y-4">{orders.slice(0, 3).map((order) => <article key={order.id} className="rounded-[24px] border bg-surface p-5 sm:flex sm:items-center sm:justify-between"><div><div className="flex items-center gap-3"><h2 className="font-bold">{order.number}</h2><Badge tone={order.status === "Livrée" ? "success" : order.status === "À préparer" ? "new" : "neutral"}>{order.status}</Badge></div><p className="mt-2 text-sm text-muted">{order.createdAt} · {order.itemCount} article(s)</p></div><strong className="mt-4 block text-lg sm:mt-0">{formatPrice(order.total)}</strong></article>)}</div>
    </div>
  );
}
