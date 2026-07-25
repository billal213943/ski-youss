"use client";

import { Archive, Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ProductActions({ productId }: { productId: string }) {
  const router = useRouter();

  async function duplicate() {
    const response = await fetch(`/api/admin/products/${productId}`, { method: "POST" });
    if (!response.ok) return toast.error("Duplication impossible.");
    toast.success("Le produit a été dupliqué en brouillon.");
    router.refresh();
  }

  async function archive() {
    if (!window.confirm("Archiver ce produit ? Il disparaîtra immédiatement de la boutique.")) return;
    const response = await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
    if (!response.ok) return toast.error("Archivage impossible.");
    toast.success("Produit archivé.");
    router.refresh();
  }

  return (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon" onClick={duplicate} aria-label="Dupliquer"><Copy className="size-4" /></Button>
      <Button variant="ghost" size="icon" onClick={archive} aria-label="Archiver"><Archive className="size-4" /></Button>
    </div>
  );
}
