import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getAdminOrders } from "@/lib/admin-repository";
import { formatPrice } from "@/lib/utils";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();
  return (
    <div>
      <div><p className="eyebrow text-accent-strong">Ventes</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Commandes</h1><p className="mt-2 text-sm text-muted">Suivez les paiements, préparations et expéditions.</p></div>
      <div className="mt-8 flex flex-col gap-3 rounded-[20px] border bg-surface p-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" /><Input placeholder="Commande, client ou e-mail…" className="border-0 bg-surface-strong pl-11 shadow-none" /></div><select className="h-11 rounded-xl border bg-surface px-4 text-sm"><option>Tous les statuts</option><option>À préparer</option><option>Expédiée</option><option>Livrée</option></select></div>
      <div className="mt-5 overflow-x-auto rounded-[24px] border bg-surface">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b bg-surface-strong/60 text-xs text-muted"><tr>{["Commande", "Client", "Date", "Articles", "Paiement", "Traitement", "Total"].map((label) => <th key={label} className="px-5 py-4 font-medium">{label}</th>)}</tr></thead>
          <tbody className="divide-y">{orders.map((order) => <tr key={order.id} className="hover:bg-surface-strong/30"><td className="px-5 py-4 font-semibold">{order.number}</td><td className="px-5 py-4">{order.customer}</td><td className="px-5 py-4 text-muted">{order.createdAt}</td><td className="px-5 py-4">{order.itemCount}</td><td className="px-5 py-4"><Badge tone={order.paymentStatus === "Payée" ? "success" : "warning"}>{order.paymentStatus}</Badge></td><td className="px-5 py-4"><select defaultValue={order.status} className="rounded-lg border bg-surface px-2 py-1.5 text-xs font-semibold"><option>À préparer</option><option>Expédiée</option><option>Livrée</option><option>Annulée</option></select></td><td className="px-5 py-4 font-semibold">{formatPrice(order.total)}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
