"use client";

import { useState } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import type { ProductCardDto } from "@/lib/types";

export function ProductGallery({ product }: { product: ProductCardDto }) {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-3 sm:grid-cols-[90px_1fr]">
      <div className="order-2 flex gap-3 overflow-x-auto sm:order-1 sm:flex-col">
        {product.images.map((image, index) => (
          <button key={image} onClick={() => setActive(index)} className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl border-2 sm:w-full ${active === index ? "border-accent-strong" : "border-transparent"}`} aria-label={`Afficher l’image ${index + 1}`}>
            <Image src={image} alt="" fill sizes="90px" className="object-cover" />
          </button>
        ))}
      </div>
      <Dialog.Root>
        <div className="group relative order-1 aspect-[4/5] overflow-hidden rounded-[30px] bg-surface-strong sm:order-2">
          <Image src={product.images[active]} alt={`${product.brand} ${product.name}`} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover transition duration-700 group-hover:scale-[1.025]" />
          <Dialog.Trigger className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-white/92 px-4 py-2.5 text-xs font-bold text-[#061927] shadow-md backdrop-blur">
            <Maximize2 className="size-4" /> Plein écran
          </Dialog.Trigger>
        </div>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/92" />
          <Dialog.Content className="fixed inset-0 z-50 grid place-items-center p-4 outline-none">
            <Dialog.Title className="sr-only">Galerie de {product.name}</Dialog.Title>
            <div className="relative h-[88vh] w-[92vw]"><Image src={product.images[active]} alt={`${product.brand} ${product.name}`} fill sizes="92vw" className="object-contain" /></div>
            <Dialog.Close className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white/12 text-white backdrop-blur" aria-label="Fermer"><X className="size-5" /></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
