"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { CartLine, CartLineDetail, ProductCardDto } from "@/lib/types";
import { products } from "@/lib/demo-data";

interface CartContextValue {
  lines: CartLine[];
  detailedLines: CartLineDetail[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  addItem: (product: ProductCardDto, variantId: string, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "sdf-guest-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setLines(JSON.parse(stored) as CartLine[]);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const addItem = useCallback((product: ProductCardDto, variantId: string, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((line) => line.productId === product.id && line.variantId === variantId);
      if (existing) {
        return current.map((line) =>
          line === existing ? { ...line, quantity: Math.min(line.quantity + quantity, 10) } : line,
        );
      }
      return [...current, { productId: product.id, variantId, quantity, productSnapshot: product }];
    });
    toast.success("Ajouté au panier", { description: "Votre sélection vous attend." });
  }, []);

  const updateQuantity = useCallback((productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setLines((current) => current.filter((line) => !(line.productId === productId && line.variantId === variantId)));
      return;
    }
    setLines((current) =>
      current.map((line) =>
        line.productId === productId && line.variantId === variantId
          ? { ...line, quantity: Math.min(quantity, 10) }
          : line,
      ),
    );
  }, []);

  const removeItem = useCallback((productId: string, variantId: string) => {
    setLines((current) => current.filter((line) => !(line.productId === productId && line.variantId === variantId)));
    toast("Article retiré du panier");
  }, []);

  const detailedLines = useMemo(
    () =>
      lines.flatMap((line) => {
        const product = line.productSnapshot ?? products.find((item) => item.id === line.productId);
        const variant = product?.variants.find((item) => item.id === line.variantId);
        return product && variant ? [{ ...line, product, variant }] : [];
      }),
    [lines],
  );

  const subtotal = detailedLines.reduce((sum, line) => sum + line.variant.price * line.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 790;

  const value = useMemo(
    () => ({
      lines,
      detailedLines,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      addItem,
      updateQuantity,
      removeItem,
      clear: () => setLines([]),
    }),
    [lines, detailedLines, subtotal, shipping, addItem, updateQuantity, removeItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart doit être utilisé dans CartProvider");
  return context;
}
