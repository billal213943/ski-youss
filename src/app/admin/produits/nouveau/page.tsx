import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
  return <div><Link href="/admin/produits" className="inline-flex items-center gap-2 text-xs font-semibold text-muted"><ArrowLeft className="size-3" /> Retour aux produits</Link><div className="mb-8 mt-5"><p className="eyebrow text-accent-strong">Nouveau</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em]">Créer un produit</h1></div><ProductForm /></div>;
}
