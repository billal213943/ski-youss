"use client";

import { useState } from "react";
import { AlertCircle, Check, FileSpreadsheet, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

interface ParsedRow {
  sku: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  variant: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  imageUrls: string;
}

export function CsvImporter() {
  const [step, setStep] = useState(1);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [progress, setProgress] = useState(0);

  function readFile(file?: File) {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result).split(/\r?\n/).filter(Boolean);
      const separator = lines[0]?.includes(";") ? ";" : ",";
      const headers = lines[0]?.split(separator).map((header) => header.trim().toLowerCase()) ?? [];
      const parsed = lines.slice(1).map((line) => {
        const cells = line.split(separator);
        const get = (name: string) => cells[headers.indexOf(name)]?.trim() ?? "";
        return {
          sku: get("sku"),
          name: get("name") || get("nom"),
          slug: get("slug"),
          brand: get("brand") || get("marque"),
          category: get("category") || get("categorie"),
          variant: get("variant") || get("variante") || get("taille"),
          price: get("price_cents") || get("prix"),
          compareAtPrice: get("compare_at_price_cents") || get("ancien_prix"),
          stock: get("stock"),
          imageUrls: get("image_urls"),
        };
      });
      setRows(parsed);
      setStep(2);
    };
    reader.readAsText(file, "utf-8");
  }

  async function importRows() {
    setStep(3);
    setProgress(20);
    const response = await fetch("/api/admin/products/import", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        rows: rows.map((row) => ({
          sku: row.sku,
          name: row.name,
          slug: row.slug,
          brand: row.brand,
          category: row.category,
          variant: row.variant,
          price_cents: row.price,
          compare_at_price_cents: row.compareAtPrice || undefined,
          stock: row.stock,
          image_urls: row.imageUrls || undefined,
        })),
      }),
    });
    setProgress(80);
    const payload = (await response.json()) as { imported?: number; error?: string; failures?: unknown[]; demo?: boolean };
    if (!response.ok && response.status !== 207) {
      setProgress(0);
      setStep(2);
      toast.error(payload.error ?? "Import impossible.");
      return;
    }
    setProgress(100);
    if (payload.failures?.length) {
      toast.warning(`${payload.imported ?? 0} lignes importées, ${payload.failures.length} en erreur.`);
    } else {
      toast.success(`${payload.imported ?? rows.length} lignes importées${payload.demo ? " en mode démonstration" : ""}.`);
    }
  }

  return (
    <div className="rounded-[26px] border bg-surface p-6 sm:p-8">
      <div className="mb-8 grid grid-cols-3 gap-3">
        {["Fichier", "Validation", "Import"].map((label, index) => (
          <div key={label} className="text-center">
            <div className={`mx-auto grid size-8 place-items-center rounded-full text-xs font-bold ${step >= index + 1 ? "bg-primary text-background" : "bg-surface-strong text-muted"}`}>
              {step > index + 1 ? <Check className="size-4" /> : index + 1}
            </div>
            <p className="mt-2 text-xs font-semibold">{label}</p>
          </div>
        ))}
      </div>
      {step === 1 && (
        <label className="grid min-h-72 cursor-pointer place-items-center rounded-[22px] border-2 border-dashed text-center">
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => readFile(event.target.files?.[0])} />
          <div><UploadCloud className="mx-auto size-8 text-accent-strong" /><p className="mt-4 font-bold">Déposez votre catalogue CSV</p><p className="mt-2 text-sm text-muted">UTF-8 · séparateur virgule ou point-virgule</p><span className="mt-5 inline-flex rounded-full border px-5 py-2.5 text-sm font-semibold">Choisir un fichier</span></div>
        </label>
      )}
      {step === 2 && (
        <div>
          <div className="flex items-center gap-3 rounded-2xl bg-success/8 p-4 text-sm"><FileSpreadsheet className="size-5 text-success" /><div><strong>{fileName}</strong><p className="mt-0.5 text-xs text-muted">{rows.length} lignes détectées dans l’aperçu</p></div></div>
          <div className="mt-5 overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="bg-surface-strong"><tr>{["Statut", "SKU", "Nom", "Marque", "Catégorie", "Prix", "Stock"].map((header) => <th key={header} className="px-4 py-3">{header}</th>)}</tr></thead>
              <tbody className="divide-y">{rows.slice(0, 50).map((row, index) => <tr key={index}><td className="px-4 py-3">{row.sku && row.name && row.slug && row.variant ? <Check className="size-4 text-success" /> : <AlertCircle className="size-4 text-danger" />}</td><td className="px-4 py-3 font-mono">{row.sku || "Manquant"}</td><td className="px-4 py-3 font-semibold">{row.name || "Manquant"}</td><td className="px-4 py-3">{row.brand}</td><td className="px-4 py-3">{row.category}</td><td className="px-4 py-3">{row.price}</td><td className="px-4 py-3">{row.stock}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="mt-6 flex justify-end gap-3"><Button variant="outline" onClick={() => setStep(1)}>Changer de fichier</Button><Button onClick={importRows}>Confirmer l’import</Button></div>
        </div>
      )}
      {step === 3 && (
        <div className="grid min-h-64 place-items-center text-center">
          <div className="w-full max-w-md"><div className="mx-auto grid size-16 place-items-center rounded-full bg-success/10"><Check className="size-7 text-success" /></div><h2 className="mt-5 text-xl font-bold">{progress >= 100 ? "Import terminé" : "Import en cours…"}</h2><p className="mt-2 text-sm text-muted">{progress >= 100 ? "Les produits et leurs variantes sont prêts dans le catalogue." : "Création des produits, variantes et images."}</p><ProgressBar value={progress} className="mt-6" /><p className="mt-2 text-xs font-semibold">{progress}%</p>{progress >= 100 && <Button className="mt-6" onClick={() => { setStep(1); setRows([]); setProgress(0); }}>Nouvel import</Button>}</div>
        </div>
      )}
    </div>
  );
}
