"use client";
import { EntityManager } from "../EntityManager";
import type { FieldDef } from "../fields";
import { brl } from "@/lib/format";
import { Badge } from "../ui";

type Row = Record<string, unknown> & { id: string };

export function GiftsManager({ rows, categories }: { rows: Row[]; categories: { id: string; name: string }[] }) {
  const fields: FieldDef[] = [
    { name: "name", label: "Nome", type: "text", required: true, full: true },
    { name: "category_id", label: "Categoria", type: "select", options: [{ value: "", label: "Sem categoria" }, ...categories.map((c) => ({ value: c.id, label: c.name }))] },
    { name: "price_cents", label: "Preço", type: "money", required: true },
    { name: "quantity", label: "Quantidade disponível", type: "nullableNumber", hint: "Deixe vazio para ilimitado (ex.: cotas)" },
    { name: "description", label: "Descrição", type: "textarea", rows: 3 },
    { name: "image_url", label: "Fotografia", type: "image" },
    { name: "infinitepay_link", label: "Link de pagamento InfinitePay", type: "text", full: true, hint: "Link oficial gerado no app/portal InfinitePay com o valor deste presente (https://…)" },
    { name: "featured", label: "Destaque", type: "toggle" },
    { name: "available", label: "Disponível para compra", type: "toggle" },
    { name: "visible", label: "Visível na loja", type: "toggle" },
  ];
  const cat = new Map(categories.map((c) => [c.id, c.name]));
  return <EntityManager table="gifts" rows={rows} fields={fields} newLabel="Novo presente" searchKeys={["name", "description"]}
    defaults={{ name: "", category_id: categories[0]?.id ?? "", price_cents: 10000, quantity: 1, description: "", image_url: null, infinitepay_link: null, featured: false, available: true, visible: true }}
    title={(r) => String(r.name)}
    render={(r) => (
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {r.image_url ? <img src={String(r.image_url)} alt="" className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-cream" />}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{String(r.name)} {Boolean(r.featured) && <span className="text-gold">★</span>}</p>
          <p className="text-xs text-ink/55">
            {brl(Number(r.price_cents))} · {cat.get(String(r.category_id)) ?? "Sem categoria"} ·{" "}
            {r.quantity == null ? "ilimitado" : `${Math.max(0, Number(r.quantity) - Number(r.sold ?? 0))} de ${String(r.quantity)} restantes`}
            {" "}{!r.infinitepay_link && <span className="text-amber-700">· sem link de cartão</span>}
          </p>
        </div>
        {!r.available && <Badge status="hidden">Indisponível</Badge>}
      </div>
    )} />;
}
