import { CalendarClock, Percent, Plus, TicketCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminPromotionsPage() {
  return (
    <div>
      <div className="flex items-end justify-between"><div><p className="eyebrow text-accent-strong">Offres commerciales</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Promotions</h1><p className="mt-2 text-sm text-muted">La remise valide la plus avantageuse est appliquée, sans cumul.</p></div><Button><Plus className="size-4" /> Créer une promotion</Button></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">{[["Promotions actives", "4", Percent], ["Codes utilisés", "126", TicketCheck], ["Programmées", "2", CalendarClock]].map(([label, value, Icon]) => { const MetricIcon = Icon as typeof Percent; return <div key={String(label)} className="rounded-[22px] border bg-surface p-5"><MetricIcon className="size-5 text-accent-strong" /><p className="mt-5 text-2xl font-bold">{String(value)}</p><p className="mt-1 text-xs text-muted">{String(label)}</p></div>; })}</div>
      <div className="mt-6 overflow-x-auto rounded-[24px] border bg-surface"><div className="grid min-w-[650px] grid-cols-[1fr_120px_180px_130px] gap-4 border-b bg-surface-strong/50 px-5 py-4 text-xs text-muted"><span>Promotion</span><span>Remise</span><span>Période</span><span>Statut</span></div>{[["Prix givrés Atomic", "−30 %", "15 juil. → 15 août", "Active"], ["Bienvenue10", "−10 €", "Sans expiration", "Active"], ["Pré-saison textile", "−15 %", "1 → 15 septembre", "Programmée"]].map((row) => <div key={row[0]} className="grid min-w-[650px] grid-cols-[1fr_120px_180px_130px] gap-4 border-b px-5 py-5 text-sm last:border-0"><strong>{row[0]}</strong><span>{row[1]}</span><span className="text-xs text-muted">{row[2]}</span><Badge tone={row[3] === "Active" ? "success" : "new"} className="w-fit">{row[3]}</Badge></div>)}</div>
    </div>
  );
}
