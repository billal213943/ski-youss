import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Boxes, Euro, PackageCheck, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminOrders } from "@/lib/admin-repository";
import { getCatalogProducts } from "@/lib/catalog-repository";
import { formatPrice } from "@/lib/utils";

const bars = [38, 56, 44, 72, 61, 83, 68, 92, 75, 88, 96, 84];

export default async function AdminDashboard() {
  const [orders, products] = await Promise.all([getAdminOrders(), getCatalogProducts()]);
  const revenue = orders.filter((order) => order.paymentStatus === "Payée").reduce((sum, order) => sum + order.total, 0);
  const metrics = [
    { label: "Chiffre d’affaires", value: formatPrice(revenue), detail: "+18,4 % ce mois", icon: Euro, tone: "text-success" },
    { label: "Commandes", value: String(orders.length), detail: "2 à préparer", icon: ShoppingBag, tone: "text-accent-strong" },
    { label: "Produits actifs", value: String(products.length), detail: "Tout le catalogue", icon: Boxes, tone: "text-accent-strong" },
    { label: "Stock faible", value: String(products.filter((product) => product.stockStatus === "low").length), detail: "Action recommandée", icon: AlertTriangle, tone: "text-warning" },
  ];

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="eyebrow text-accent-strong">Vendredi 24 juillet</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Bonjour Camille.</h1><p className="mt-2 text-sm text-muted">Voici ce qui se passe sur la boutique aujourd’hui.</p></div>
        <Button asChild><Link href="/admin/produits/nouveau">Ajouter un produit</Link></Button>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => <article key={metric.label} className="rounded-[22px] border bg-surface p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold text-muted">{metric.label}</p><p className="mt-3 text-2xl font-bold tracking-tight">{metric.value}</p></div><div className="grid size-10 place-items-center rounded-xl bg-surface-strong"><metric.icon className={`size-4 ${metric.tone}`} /></div></div><p className={`mt-4 text-xs font-semibold ${metric.tone}`}>{metric.detail}</p></article>)}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_.6fr]">
        <section className="rounded-[24px] border bg-surface p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-bold">Chiffre d’affaires</h2><p className="mt-1 text-xs text-muted">12 derniers mois</p></div><strong>{formatPrice(revenue)}</strong></div>
          <div className="mt-8 flex h-56 items-end gap-2 border-b border-l px-3 pt-5" aria-label="Graphique du chiffre d’affaires mensuel">
            {bars.map((height, index) => <div key={index} className="group relative flex-1 rounded-t-md bg-accent/75 transition hover:bg-accent-strong" style={{ height: `${height}%` }}><span className="absolute -top-6 left-1/2 hidden -translate-x-1/2 text-[9px] font-bold group-hover:block">{height}k</span></div>)}
          </div>
          <div className="mt-3 grid grid-cols-12 text-center text-[9px] text-muted">{["Aoû", "Sep", "Oct", "Nov", "Déc", "Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil"].map((month) => <span key={month}>{month}</span>)}</div>
        </section>
        <section className="rounded-[24px] border bg-surface p-6">
          <div className="flex items-center justify-between"><h2 className="font-bold">À traiter</h2><Badge tone="new">4 actions</Badge></div>
          <div className="mt-6 space-y-3">
            {[["2 commandes à préparer", "Avant 15 h", PackageCheck], ["3 stocks presque épuisés", "Catalogue", AlertTriangle], ["2 avis à modérer", "Avis clients", ArrowUpRight]].map(([title, text, Icon]) => {
              const ActionIcon = Icon as typeof PackageCheck;
              return <Link key={String(title)} href="#" className="flex items-center gap-3 rounded-2xl bg-surface-strong p-4 hover:bg-border/60"><div className="grid size-9 place-items-center rounded-xl bg-surface"><ActionIcon className="size-4" /></div><div><p className="text-sm font-semibold">{String(title)}</p><p className="mt-0.5 text-[11px] text-muted">{String(text)}</p></div></Link>;
            })}
          </div>
        </section>
      </div>
      <section className="mt-6 rounded-[24px] border bg-surface p-6">
        <div className="flex items-center justify-between"><div><h2 className="font-bold">Dernières commandes</h2><p className="mt-1 text-xs text-muted">Mises à jour en temps réel</p></div><Link href="/admin/commandes" className="text-xs font-semibold underline underline-offset-4">Tout voir</Link></div>
        <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b text-xs text-muted"><tr><th className="pb-3 font-medium">Commande</th><th className="pb-3 font-medium">Client</th><th className="pb-3 font-medium">Date</th><th className="pb-3 font-medium">Statut</th><th className="pb-3 text-right font-medium">Total</th></tr></thead><tbody className="divide-y">{orders.map((order) => <tr key={order.id}><td className="py-4 font-semibold">{order.number}</td><td className="py-4">{order.customer}</td><td className="py-4 text-muted">{order.createdAt}</td><td className="py-4"><Badge tone={order.status === "À préparer" ? "new" : order.status === "Livrée" ? "success" : "neutral"}>{order.status}</Badge></td><td className="py-4 text-right font-semibold">{formatPrice(order.total)}</td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}
