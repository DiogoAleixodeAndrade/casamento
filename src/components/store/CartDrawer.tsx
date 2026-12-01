"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { brl } from "@/lib/format";
import { useCart } from "./cart";
import { GiftImage } from "@/components/site/GiftCard";

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button onClick={() => setOpen(true)} className="no-print fixed bottom-5 left-5 z-40 flex items-center gap-3 border border-cafe bg-cafe py-3 pl-4 pr-5 text-ivory shadow-[0_10px_30px_-12px_rgba(46,36,30,.5)]"
      aria-label={`Abrir carrinho com ${count} item(ns)`}>
      <ShoppingBag size={16} strokeWidth={1.2} />
      <span className="font-sans text-[0.68rem] uppercase tracking-[0.22em]">Presentes · {count}</span>
    </button>
  );
}

export function CartDrawer() {
  const { lines, custom_cents, total, open, setOpen, setQty, remove, setCustom } = useCart();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside role="dialog" aria-modal="true" aria-label="Carrinho de presentes"
            className="paper fixed inset-y-0 right-0 z-[71] flex w-full max-w-md flex-col"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween", duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center justify-between border-b border-cafe/10 px-6 py-5">
              <p className="font-display text-3xl text-cafe">Seus presentes</p>
              <button onClick={() => setOpen(false)} aria-label="Fechar"><X strokeWidth={1} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              {lines.length === 0 && custom_cents === 0 && (
                <p className="py-16 text-center font-serif text-lg italic text-ink/60">Nenhum presente escolhido ainda.</p>
              )}
              <ul className="divide-y divide-cafe/10">
                {lines.map((l) => (
                  <li key={l.gift_id} className="flex gap-4 py-5">
                    <div className="h-20 w-16 shrink-0 overflow-hidden"><GiftImage gift={l} /></div>
                    <div className="flex-1">
                      <p className="font-display text-xl leading-tight text-cafe">{l.name}</p>
                      <p className="mt-1 font-sans text-sm text-gold">{brl(l.price_cents)}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <button onClick={() => setQty(l.gift_id, l.quantity - 1)} aria-label="Diminuir" className="border border-cafe/20 p-1"><Minus size={12} /></button>
                        <span className="w-5 text-center font-sans text-sm">{l.quantity}</span>
                        <button onClick={() => setQty(l.gift_id, l.quantity + 1)} aria-label="Aumentar" className="border border-cafe/20 p-1"><Plus size={12} /></button>
                        <button onClick={() => remove(l.gift_id)} className="ml-auto font-sans text-[0.62rem] uppercase tracking-[0.18em] text-cafe/60 underline">Remover</button>
                      </div>
                    </div>
                  </li>
                ))}
                {custom_cents > 0 && (
                  <li className="flex items-center justify-between py-5">
                    <div>
                      <p className="font-display text-xl text-cafe">Contribuição livre</p>
                      <p className="font-sans text-sm text-gold">{brl(custom_cents)}</p>
                    </div>
                    <button onClick={() => setCustom(0)} className="font-sans text-[0.62rem] uppercase tracking-[0.18em] text-cafe/60 underline">Remover</button>
                  </li>
                )}
              </ul>
            </div>
            <div className="border-t border-cafe/10 px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-cafe">Total</span>
                <span className="font-display text-3xl text-cafe">{brl(total)}</span>
              </div>
              <Link href="/presentes/checkout" onClick={() => setOpen(false)}
                className={`btn-solid mt-5 w-full ${total === 0 ? "pointer-events-none opacity-40" : ""}`} aria-disabled={total === 0}>
                Finalizar presente
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
