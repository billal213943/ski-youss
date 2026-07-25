import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { CsvImporter } from "@/components/admin/csv-importer";

export default function ImportProductsPage() {
  return (
    <div>
      <Link href="/admin/produits" className="inline-flex items-center gap-2 text-xs font-semibold text-muted"><ArrowLeft className="size-3" /> Retour aux produits</Link>
      <div className="mb-8 mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow text-accent-strong">Import en masse</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em]">Importer un catalogue CSV</h1><p className="mt-2 text-sm text-muted">Prévisualisez et corrigez les données avant toute écriture.</p></div><a href="/modele-import-produits.csv" className="inline-flex items-center gap-2 text-xs font-semibold underline underline-offset-4"><Download className="size-4" /> Télécharger le modèle</a></div>
      <CsvImporter />
    </div>
  );
}
