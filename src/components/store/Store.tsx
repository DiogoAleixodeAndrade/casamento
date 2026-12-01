"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Gift, GiftCategory } from "@/lib/types";
import { brl } from "@/lib/format";
import { GiftImage, giftRemaining } from "@/components/site/GiftCard";
import { useCart } from "./cart";

const RANGES = [
  { id: "all", label: "Todos os valores", min: 0, max: Infinity },
  { id: "a", label: "Até R$ 200", min: 0, max: 20000 },
  { id: "b", label: "R$ 200 a R$ 500", min: 20000, max: 50000 },
  { id: "c", label: "R$ 500 a R$ 1.000", min: 50000, max: 100000 },
  { id: "d", label: "Acima de R$ 1.000", min: 100000, max: Infinity },
];

export function Store({ gifts, categories }: { gifts: Gift[]; categories: GiftCategory[] }) {
  const cart = useCart();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [range, setRange] = useState("all");
  const [sort, setSort] = useState<"featured" | "asc" | "desc">("featured");
  const [customReais, setCustomReais] = useState("");

  const list = useMemo(() => {
    const r = RANGES.find((x) => x.id === range)!;
    const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const nq = norm(q);
    const out = gifts.filter((g) =>
      (cat === "all" || g.category_id === cat) &&
      g.price_cents >= r.min && g.price_cents < r.max &&
      (!nq || norm(g.name + " " + g.description).includes(nq)));
    if (sort === "asc") out.sort((a, b) => a.price_cents - b.price_cents);
    else if (sort === "desc") out.sort((a, b) => b.price_cents - a.price_cents);
    else out.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order);
    return out;
  }, [gifts, q, cat, range, sort]);

  return (
    <div>
      <div className="mb-10 flex flex-wrap justify-center gap-x-7 gap-y-3" role="tablist" aria-label="Categorias">
        {[{ id: "all", name: "Todos" }, ...categories].map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}
            className={`border-b pb-1 font-sans text-[0.68rem] uppercase tracking-[0.24em] transition ${cat === c.id ? "border-gold text-cafe" : "border-transparent text-cafe/50 hover:text-cafe"}`}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="mb-14 grid gap-6 border-y border-cafe/15 py-6 sm:grid-cols-3">
        <label className="relative block">
          <span className="sr-only">Buscar presente</span>
          <Search size={15} className="absolute left-0 top-1/2 -translate-y-1/2 text-cafe/50" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar presente" className="field pl-6 text-base" />
        </label>
        <label className="block">
          <span className="sr-only">Faixa de preço</span>
          <select value={range} onChange={(e) => setRange(e.target.value)} className="field text-base">
            {RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Ordenar</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="field text-base">
            <option value="featured">Destaques</option>
            <option value="asc">Menor valor</option>
            <option value="desc">Maior valor</option>
          </select>
        </label>
      </div>

      {list.length === 0 && <p className="py-10 text-center font-serif text-xl italic text-ink/60">Nenhum presente encontrado com esses filtros.</p>}
      <div className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((g) => {
          const left = giftRemaining(g);
          const soldOut = !g.available || left === 0;
          return (
            <article key={g.id} className="group flex flex-col">
              <div className="relative aspect-[4/5] overflow-hidden">
                <GiftImage gift={g} className="transition-transform duration-[1.4s] group-hover:scale-105" />
                {g.featured && <span className="absolute left-4 top-4 bg-ivory/90 px-3 py-1 font-sans text-[0.58rem] uppercase tracking-[0.24em] text-cafe">Destaque</span>}
                {soldOut && <div className="absolute inset-0 flex items-center justify-center bg-ivory/70 font-script text-4xl text-cafe">Presenteado</div>}
              </div>
              <h3 className="mt-6 font-display text-[1.75rem] leading-tight text-cafe">{g.name}</h3>
              <p className="mt-2 flex-1 font-serif text-lg leading-snug text-ink/65">{g.description}</p>
              <div className="mt-5 flex items-center justify-between border-t border-cafe/15 pt-4">
                <div>
                  <p className="font-display text-2xl text-cafe">{brl(g.price_cents)}</p>
                  <p className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-cafe/55">
                    {soldOut ? "Indisponível" : left == null ? "Disponível" : `${left} disponível(is)`}
                  </p>
                </div>
                <button disabled={soldOut} className="btn-line px-5 py-3"
                  onClick={() => cart.add({ gift_id: g.id, name: g.name, price_cents: g.price_cents, image_url: g.image_url, max: left })}>
                  Presentear
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className="mt-28 border border-cafe/15 p-8 text-center sm:p-14">
        <p className="eyebrow">Do seu jeito</p>
        <h2 className="mt-4 text-4xl text-cafe sm:text-5xl">Contribuição com valor livre</h2>
        <p className="mx-auto mt-4 max-w-lg font-serif text-lg text-ink/70">Prefere escolher o valor? Ele será usado com carinho na nossa lua de mel e no nosso lar.</p>
        <form className="mx-auto mt-8 flex max-w-sm items-end gap-4" onSubmit={(e) => {
          e.preventDefault();
          const cents = Math.round(parseFloat(customReais.replace(/\./g, "").replace(",", ".")) * 100);
          if (cents >= 1000) { cart.setCustom(cents); cart.setOpen(true); setCustomReais(""); }
        }}>
          <label className="flex-1 text-left">
            <span className="label">Valor (mínimo R$ 10)</span>
            <span className="flex items-baseline gap-2"><span className="font-serif text-lg text-cafe">R$</span>
              <input inputMode="decimal" value={customReais} onChange={(e) => setCustomReais(e.target.value.replace(/[^\d.,]/g, ""))} className="field" placeholder="150,00" required />
            </span>
          </label>
          <button className="btn-solid">Adicionar</button>
        </form>
      </section>
    </div>
  );
}
