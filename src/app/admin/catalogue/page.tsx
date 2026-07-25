import { GripVertical, MoreHorizontal, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const dynamicFilters = [
  ["Marque", "multiselect", "8 options", "Toutes catégories"],
  ["Genre", "multiselect", "3 options", "Toutes catégories"],
  ["Discipline", "multiselect", "4 options", "Ski, Snowboard"],
  ["Taille / longueur", "range", "18 valeurs", "Ski, Snowboard"],
  ["Prix", "range", "Dynamique", "Toutes catégories"],
  ["Niveau", "multiselect", "4 options", "Ski, Snowboard"],
  ["Année", "multiselect", "3 options", "Toutes catégories"],
  ["Patin", "range", "61–120 mm", "Ski"],
  ["Couleur", "color", "4 options", "Toutes catégories"],
  ["État", "multiselect", "3 options", "Toutes catégories"],
  ["Fixations incluses", "boolean", "Oui / Non", "Ski"],
];

export default function AdminCatalogPage() {
  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow text-accent-strong">Structure dynamique</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Catalogue & filtres</h1><p className="mt-2 text-sm text-muted">Chaque option ajoutée ici apparaît automatiquement dans la boutique.</p></div><Button><Plus className="size-4" /> Nouveau filtre</Button></div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_330px]">
        <section className="overflow-hidden rounded-[24px] border bg-surface"><div className="border-b p-5"><h2 className="font-bold">Filtres actifs</h2><p className="mt-1 text-xs text-muted">Glissez pour modifier l’ordre d’affichage.</p></div><div className="divide-y">{dynamicFilters.map(([label, type, values, categories]) => <div key={label} className="grid grid-cols-[28px_1fr_110px_140px_40px] items-center gap-3 px-5 py-4 text-sm"><GripVertical className="size-4 text-muted" /><div><strong>{label}</strong><p className="mt-1 text-[11px] text-muted">{values}</p></div><Badge tone="neutral">{type}</Badge><span className="text-xs text-muted">{categories}</span><MoreHorizontal className="size-4 text-muted" /></div>)}</div></section>
        <aside className="space-y-5"><section className="rounded-[24px] border bg-surface p-5"><h2 className="font-bold">Taxonomies</h2><div className="mt-5 space-y-3">{[["Marques", 8], ["Catégories", 5], ["Disciplines", 4], ["Couleurs", 4]].map(([label, count]) => <button key={String(label)} className="flex w-full items-center justify-between rounded-xl bg-surface-strong px-4 py-3 text-sm font-semibold"><span>{label}</span><Badge tone="neutral">{count}</Badge></button>)}</div></section><section className="rounded-[24px] bg-[#0a304d] p-5 text-white"><h2 className="font-bold">Conseil</h2><p className="mt-2 text-xs leading-5 text-white/62">Un filtre numérique utilise automatiquement une plage. Un filtre couleur affiche une pastille et son libellé accessible.</p></section></aside>
      </div>
    </div>
  );
}
