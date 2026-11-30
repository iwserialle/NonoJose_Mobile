import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { PRODUCTS } from '@/data/products';
import { empanadaCount, subtotalCents, type CartLine } from '@/lib/order-rules';

type Cart = {
  lines: CartLine[];
  qty: (productId: string) => number;
  setQty: (productId: string, qty: number) => void;
  /** Adds (or removes, with a negative step) a few at a time. */
  step: (productId: string, by: number) => void;
  replaceAll: (lines: CartLine[]) => void;
  clear: () => void;
  /** The order being changed, when Change order was pressed (else null). */
  editingOrderId: string | null;
  startEditing: (orderId: string, lines: CartLine[]) => void;
  count: number;
  subtotal: number;
};

const CartContext = createContext<Cart | null>(null);

/** How many the plus and minus buttons add or take away. */
export const STEP = 6;

export function CartProvider({
  children,
  initial = [],
}: {
  children: ReactNode;
  initial?: CartLine[];
}) {
  const [lines, setLines] = useState<CartLine[]>(initial);
  const [editingOrderId, setEditing] = useState<string | null>(null);
  const value = useMemo<Cart>(() => {
    const qty = (id: string) => lines.find((l) => l.productId === id)?.qty ?? 0;
    const setQty = (id: string, q: number) =>
      setLines((prev) => {
        const rest = prev.filter((l) => l.productId !== id);
        return q > 0 ? [...rest, { productId: id, qty: q }] : rest;
      });
    return {
      lines,
      qty,
      setQty,
      step: (id, by) => setQty(id, Math.max(0, qty(id) + by)),
      replaceAll: (next) => {
        setEditing(null);
        setLines(next.filter((l) => l.qty > 0));
      },
      clear: () => {
        setLines([]);
        setEditing(null);
      },
      editingOrderId,
      startEditing: (id, next) => {
        setEditing(id);
        setLines(next.filter((l) => l.qty > 0));
      },
      count: empanadaCount(lines, PRODUCTS),
      subtotal: subtotalCents(lines, PRODUCTS),
    };
  }, [lines, editingOrderId]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}
