"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { gift_id: string; name: string; price_cents: number; quantity: number; image_url: string | null; max: number | null };
type Cart = {
  lines: CartLine[]; custom_cents: number; count: number; total: number; ready: boolean;
  add: (l: Omit<CartLine, "quantity">) => void; setQty: (id: string, q: number) => void; remove: (id: string) => void;
  setCustom: (c: number) => void; clear: () => void; open: boolean; setOpen: (v: boolean) => void;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "dd-cart-v1";

/** O carrinho fica apenas no navegador do convidado (conveniência). Preços são recalculados no servidor. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [custom, setCustom] = useState(0);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw);
        setLines(Array.isArray(v.lines) ? v.lines : []);
        setCustom(Number(v.custom_cents) || 0);
      }
    } catch { /* sem armazenamento */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify({ lines, custom_cents: custom })); } catch { /* ignore */ }
  }, [lines, custom, ready]);

  const value = useMemo<Cart>(() => ({
    lines, custom_cents: custom, ready, open, setOpen,
    count: lines.reduce((a, l) => a + l.quantity, 0) + (custom > 0 ? 1 : 0),
    total: lines.reduce((a, l) => a + l.quantity * l.price_cents, 0) + custom,
    add: (l) => {
      setLines((cur) => {
        const ex = cur.find((x) => x.gift_id === l.gift_id);
        if (ex) return cur.map((x) => (x.gift_id === l.gift_id ? { ...x, quantity: Math.min(x.quantity + 1, l.max ?? 50) } : x));
        return [...cur, { ...l, quantity: 1 }];
      });
      setOpen(true);
    },
    setQty: (id, q) => setLines((cur) => cur.map((x) => (x.gift_id === id ? { ...x, quantity: Math.max(1, Math.min(q, x.max ?? 50)) } : x))),
    remove: (id) => setLines((cur) => cur.filter((x) => x.gift_id !== id)),
    setCustom: (c) => setCustom(Math.max(0, Math.round(c))),
    clear: () => { setLines([]); setCustom(0); },
  }), [lines, custom, ready, open]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart fora do CartProvider");
  return c;
}
