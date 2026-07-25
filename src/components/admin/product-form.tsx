"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GripVertical, ImagePlus, Save, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminProductSchema, type AdminProductFormInput, type AdminProductInput } from "@/lib/schemas";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function ProductForm() {
  const [images, setImages] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const form = useForm<AdminProductFormInput, unknown, AdminProductInput>({
    resolver: zodResolver(adminProductSchema),
    defaultValues: {
      name: "",
      slug: "",
      brand: "",
      category: "Ski",
      discipline: "",
      description: "",
      status: "draft",
      featured: false,
      seoTitle: "",
      seoDescription: "",
      publishAt: "",
      unpublishAt: "",
      variants: [{ label: "", sku: "", priceCents: 0, stock: 0 }],
    },
  });
  const variants = useFieldArray({ control: form.control, name: "variants" });

  async function submit(values: AdminProductInput) {
    setSaving(true);
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    const payload = (await response.json()) as { id?: string; error?: string; demo?: boolean };
    if (!response.ok || !payload.id) {
      setSaving(false);
      toast.error(payload.error ?? "Enregistrement impossible.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (supabase && images.length) {
      for (let index = 0; index < images.length; index += 1) {
        const file = images[index];
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
        const path = `${payload.id}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, {
          cacheControl: "31536000",
          contentType: file.type,
          upsert: false,
        });
        if (uploadError) {
          toast.error(`Échec de l’image ${file.name}`);
          continue;
        }
        await supabase.from("product_images").insert({
          product_id: payload.id,
          storage_path: path,
          alt_text: values.name,
          sort_order: index,
          is_primary: index === 0,
        });
      }
    }
    setSaving(false);
    toast.success("Produit enregistré", {
      description: payload.demo
        ? "Mode démonstration : aucune donnée distante n’a été écrite."
        : "Le produit et ses images ont été enregistrés.",
    });
  }

  return (
    <form onSubmit={form.handleSubmit(submit)} className="grid items-start gap-6 xl:grid-cols-[1fr_330px]">
      <div className="space-y-6">
        <section className="rounded-[24px] border bg-surface p-6"><h2 className="font-bold">Informations principales</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="sm:col-span-2"><span className="mb-2 block text-xs font-semibold">Nom du produit</span><Input {...form.register("name")} placeholder="Ex. Atomic Redster Q7 2026" /></label><label><span className="mb-2 block text-xs font-semibold">Slug</span><Input {...form.register("slug")} placeholder="atomic-redster-q7-2026" /></label><label><span className="mb-2 block text-xs font-semibold">Marque</span><Input {...form.register("brand")} placeholder="Atomic" /></label><label><span className="mb-2 block text-xs font-semibold">Catégorie</span><select {...form.register("category")} className="h-11 w-full rounded-xl border bg-surface px-4 text-sm"><option>Ski</option><option>Chaussures</option><option>Snowboard</option><option>Textile</option><option>Accessoires</option></select></label><label><span className="mb-2 block text-xs font-semibold">Discipline</span><Input {...form.register("discipline")} placeholder="Piste, freeride…" /></label><label className="sm:col-span-2"><span className="mb-2 block text-xs font-semibold">Description</span><textarea {...form.register("description")} rows={6} className="w-full rounded-xl border bg-surface p-4 text-sm outline-none focus:border-accent-strong" /></label></div></section>
        <section className="rounded-[24px] border bg-surface p-6"><div className="flex items-center justify-between"><div><h2 className="font-bold">Variantes et stock</h2><p className="mt-1 text-xs text-muted">Chaque taille possède sa référence, son prix et son stock.</p></div><Button type="button" variant="outline" size="sm" onClick={() => variants.append({ label: "", sku: "", priceCents: 0, stock: 0 })}>Ajouter une variante</Button></div><div className="mt-5 space-y-3">{variants.fields.map((field, index) => <div key={field.id} className="grid gap-2 rounded-2xl bg-surface-strong p-3 sm:grid-cols-[1fr_1fr_1fr_90px_40px]"><label className="text-xs font-semibold">Taille / longueur<Input className="mt-2 bg-surface" {...form.register(`variants.${index}.label`)} placeholder="176 cm" /></label><label className="text-xs font-semibold">SKU<Input className="mt-2 bg-surface" {...form.register(`variants.${index}.sku`)} placeholder="SD-0001-176" /></label><label className="text-xs font-semibold">Prix TTC en centimes<Input className="mt-2 bg-surface" type="number" {...form.register(`variants.${index}.priceCents`, { valueAsNumber: true })} placeholder="55990" /></label><label className="text-xs font-semibold">Stock<Input className="mt-2 bg-surface" type="number" {...form.register(`variants.${index}.stock`, { valueAsNumber: true })} /></label><Button type="button" variant="ghost" size="icon" className="self-end" disabled={variants.fields.length === 1} onClick={() => variants.remove(index)} aria-label="Supprimer la variante"><Trash2 className="size-4" /></Button></div>)}</div></section>
        <section className="rounded-[24px] border bg-surface p-6"><h2 className="font-bold">Médias</h2><div className="mt-5 rounded-[20px] border-2 border-dashed p-8 text-center"><UploadCloud className="mx-auto size-7 text-accent-strong" /><p className="mt-3 text-sm font-semibold">Glissez vos images ici</p><p className="mt-1 text-xs text-muted">WebP, AVIF, JPEG ou PNG · 10 Mo maximum</p><label className="mt-4 inline-flex cursor-pointer"><input type="file" multiple accept="image/*" className="sr-only" onChange={(event) => setImages(Array.from(event.target.files ?? []))} /><span className="rounded-full border px-4 py-2 text-xs font-semibold">Parcourir</span></label></div>{images.length > 0 && <div className="mt-4 space-y-2">{images.map((image, index) => <div key={`${image.name}-${image.lastModified}`} className="flex items-center gap-3 rounded-xl bg-surface-strong p-3"><GripVertical className="size-4 text-muted" /><ImagePlus className="size-4" /><span className="flex-1 text-xs font-medium">{image.name}</span>{index === 0 && <span className="text-[10px] font-bold text-success">PRINCIPALE</span>}<button type="button" onClick={() => setImages((current) => current.filter((item) => item !== image))} aria-label={`Retirer ${image.name}`}><Trash2 className="size-4 text-muted" /></button></div>)}</div>}</section>
        <section className="rounded-[24px] border bg-surface p-6"><h2 className="font-bold">Référencement</h2><div className="mt-5 space-y-4"><label><span className="mb-2 block text-xs font-semibold">SEO Title</span><Input {...form.register("seoTitle")} /></label><label><span className="mb-2 block text-xs font-semibold">SEO Description</span><textarea {...form.register("seoDescription")} rows={3} className="w-full rounded-xl border bg-surface p-4 text-sm" /></label></div></section>
      </div>
      <aside className="sticky top-28 space-y-5"><section className="rounded-[24px] border bg-surface p-5"><h2 className="font-bold">Publication</h2><div className="mt-5 space-y-4"><label><span className="mb-2 block text-xs font-semibold">Statut</span><select {...form.register("status")} className="h-11 w-full rounded-xl border bg-surface px-4 text-sm"><option value="draft">Brouillon</option><option value="published">Publié</option><option value="archived">Archivé</option></select></label><label className="flex items-center justify-between text-sm font-medium">Mettre en avant<input type="checkbox" {...form.register("featured")} className="size-4 accent-[#2d8fd5]" /></label><label><span className="mb-2 block text-xs font-semibold">Publication programmée</span><Input type="datetime-local" {...form.register("publishAt")} /></label><label><span className="mb-2 block text-xs font-semibold">Retrait programmé</span><Input type="datetime-local" {...form.register("unpublishAt")} /></label></div><Button type="submit" disabled={saving} className="mt-6 w-full"><Save className="size-4" /> {saving ? "Enregistrement…" : "Enregistrer"}</Button></section><section className="rounded-[24px] border bg-surface p-5"><h2 className="font-bold">Aperçu</h2><div className="mt-4 grid aspect-[4/3] place-items-center rounded-2xl bg-surface-strong text-center text-xs text-muted"><ImagePlus className="mx-auto mb-2 size-6" />Ajoutez une image principale</div></section></aside>
    </form>
  );
}
