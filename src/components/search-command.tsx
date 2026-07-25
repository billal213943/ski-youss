"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { products } from "@/lib/demo-data";
import { formatPrice } from "@/lib/utils";

export function SearchCommand() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return products.slice(0, 4);
    return products
      .filter((product) => `${product.brand} ${product.name} ${product.category}`.toLowerCase().includes(value))
      .slice(0, 6);
  }, [query]);

  return (
    <Dialog.Root>
      <Dialog.Trigger className="grid size-10 place-items-center rounded-full hover:bg-surface-strong" aria-label="Rechercher">
        <Search className="size-[19px]" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#020d15]/65 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-[8vh] z-50 w-[min(92vw,720px)] -translate-x-1/2 overflow-hidden rounded-[28px] border bg-surface shadow-2xl outline-none">
          <Dialog.Title className="sr-only">Rechercher un produit</Dialog.Title>
          <div className="flex items-center border-b px-5">
            <Search className="size-5 text-muted" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Un modèle, une marque, une catégorie…"
              className="h-16 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-muted"
            />
            <Dialog.Close className="grid size-9 place-items-center rounded-full hover:bg-surface-strong" aria-label="Fermer">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <div className="max-h-[65vh] overflow-y-auto p-3">
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted">
              {query ? `${results.length} suggestion(s)` : "Populaires en ce moment"}
            </p>
            {results.map((product) => (
              <Dialog.Close key={product.id} asChild>
                <Link href={`/produit/${product.slug}`} className="flex items-center gap-4 rounded-2xl p-3 hover:bg-surface-strong">
                  <div className="relative size-16 overflow-hidden rounded-xl bg-surface-strong">
                    <Image src={product.image} alt="" fill className="object-cover" sizes="64px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">{product.brand}</p>
                    <p className="truncate font-semibold">{product.name}</p>
                  </div>
                  <strong className="text-sm">{formatPrice(product.price)}</strong>
                </Link>
              </Dialog.Close>
            ))}
            {results.length === 0 && <p className="px-3 py-10 text-center text-sm text-muted">Aucun résultat. Essayez une marque ou une catégorie.</p>}
          </div>
          <div className="border-t p-4 text-center">
            <Dialog.Close asChild>
              <Link href={`/catalogue?q=${encodeURIComponent(query)}`} className="text-sm font-semibold text-accent-strong hover:underline">
                Voir tous les résultats
              </Link>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
