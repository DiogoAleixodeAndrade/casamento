"use client";
import { useMemo, useState, useTransition } from "react";
import { Download, Eye, Search } from "lucide-react";
import type { Order, OrderItem } from "@/lib/types";
import { brl, fmtDateTime } from "@/lib/format";
import { setOrderStatus } from "@/lib/admin/finance";
import { Badge, Btn, Drawer, Empty, Field, inputCls, useToast } from "../ui";

type O = Order & { items: OrderItem[]; payments: { event: string; created_at: string; raw: unknown; transaction_id: string | null }[] };

export function FinanceAdmin({ orders, feePercent }: { orders: O[]; feePercent: number }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [method, setMethod] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [open, setOpen] = useState<O | null>(null);
  const [form, setForm] = useState({ transaction_id: "", fee: "", note: "" });
  const [pending, start] = useTransition();
  const toast = useToast();

  const list = useMemo(() => orders.filter((o) => {
    if (status !== "all" && o.status !== status) return false;
    if (method !== "all" && o.method !== method) return false;
    const d = o.created_at.slice(0, 10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    if (min && o.total_cents < Number(min) * 100) return false;
    if (max && o.total_cents > Number(max) * 100) return false;
    const n = q.toLowerCase();
    if (n && !`${o.code} ${o.buyer_name} ${o.transaction_id ?? ""} ${o.items.map((i) => i.name).join(" ")}`.toLowerCase().includes(n)) return false;
    return true;
  }), [orders, q, status, method, from, to, min, max]);

  const sum = (f: (o: O) => boolean, k: "total_cents" | "net_cents" | "fee_cents" = "total_cents") => list.filter(f).reduce((a, o) => a + o[k], 0);

  function openOrder(o: O) {
    setOpen(o);
    setForm({ transaction_id: o.transaction_id ?? "", fee: ((o.fee_cents || (o.method === "card" ? Math.round(o.total_cents * feePercent / 100) : 0)) / 100).toFixed(2), note: o.admin_notes ?? "" });
  }
  function change(s: "paid" | "cancelled" | "pending") {
    if (!open) return;
    if (s === "paid" && !confirm(`Confirmar o recebimento de ${brl(open.total_cents)}? Faça isso somente após conferir no extrato.`)) return;
    start(async () => {
      const r = await setOrderStatus({ id: open.id, status: s, transaction_id: form.transaction_id || undefined, fee_cents: Math.round(parseFloat(form.fee || "0") * 100), note: form.note });
      if (!r.ok) return toast("error", r.error);
      toast("ok", s === "paid" ? "Pagamento confirmado." : s === "cancelled" ? "Pedido cancelado." : "Pedido voltou para pendente.");
      location.reload();
    });
  }
  function exportCsv() {
    const rows = [["Pedido", "Data", "Convidado", "Anônimo", "Presentes", "Valor bruto", "Taxas", "Valor líquido", "Forma", "Status", "Transação", "Mensagem", "Pago em"],
      ...list.map((o) => [o.code, fmtDateTime(o.created_at), o.buyer_name, o.anonymous ? "sim" : "não", o.items.map((i) => `${i.quantity}x ${i.name}`).join(" | "),
        (o.total_cents / 100).toFixed(2).replace(".", ","), (o.fee_cents / 100).toFixed(2).replace(".", ","), (o.net_cents / 100).toFixed(2).replace(".", ","),
        o.method === "pix" ? "Pix" : "Cartão", o.status, o.transaction_id ?? "", o.message, fmtDateTime(o.paid_at)])];
    const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `financeiro-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Recebido (líquido)", brl(sum((o) => o.status === "paid", "net_cents"))], ["Bruto confirmado", brl(sum((o) => o.status === "paid"))],
          ["Taxas", brl(sum((o) => o.status === "paid", "fee_cents"))], ["Pendente", brl(sum((o) => o.status === "pending"))]].map(([l, v]) => (
          <div key={l} className="rounded-md border border-cafe/10 bg-white p-3"><p className="text-xs text-ink/50">{l}</p><p className="font-display text-2xl text-cafe">{v}</p></div>
        ))}
      </div>
      <div className="mb-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-8">
        <label className="relative lg:col-span-2"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input className={`${inputCls} pl-8`} placeholder="Pedido, nome, presente" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Todos status</option><option value="pending">Pendentes</option><option value="paid">Confirmados</option><option value="cancelled">Cancelados</option>
        </select>
        <select className={inputCls} value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="all">Pix e cartão</option><option value="pix">Pix</option><option value="card">Cartão</option>
        </select>
        <input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="De" />
        <input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} aria-label="Até" />
        <input type="number" className={inputCls} placeholder="Mín. R$" value={min} onChange={(e) => setMin(e.target.value)} />
        <input type="number" className={inputCls} placeholder="Máx. R$" value={max} onChange={(e) => setMax(e.target.value)} />
      </div>
      <div className="mb-3 flex justify-end"><Btn variant="outline" onClick={exportCsv}><Download size={16} /> Exportar relatório</Btn></div>

      {list.length === 0 ? <Empty>Nenhum pedido no filtro selecionado.</Empty> : (
        <div className="overflow-x-auto rounded-md border border-cafe/10 bg-white">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-cream/60 text-left text-xs uppercase tracking-wider text-cafe/70">
              <tr>{["Pedido", "Data", "Convidado", "Presentes", "Bruto", "Taxas", "Líquido", "Forma", "Status", ""].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-cafe/5">
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-cream/30">
                  <td className="px-3 py-2 font-mono text-xs">{o.code}</td>
                  <td className="px-3 py-2 text-xs text-ink/60">{fmtDateTime(o.created_at)}</td>
                  <td className="px-3 py-2">{o.buyer_name}{o.anonymous && <span className="ml-1 text-xs text-ink/40">(anônimo)</span>}</td>
                  <td className="max-w-[220px] truncate px-3 py-2 text-ink/70">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</td>
                  <td className="px-3 py-2">{brl(o.total_cents)}</td>
                  <td className="px-3 py-2 text-ink/60">{brl(o.fee_cents)}</td>
                  <td className="px-3 py-2">{brl(o.net_cents)}</td>
                  <td className="px-3 py-2">{o.method === "pix" ? "Pix" : "Cartão"}</td>
                  <td className="px-3 py-2"><Badge status={o.status} />{o.status === "pending" && o.guest_reported_at && <span className="ml-1 text-[0.65rem] text-amber-700">avisou pagamento</span>}</td>
                  <td className="px-3 py-2"><Btn size="sm" variant="ghost" onClick={() => openOrder(o)}><Eye size={14} /> Detalhes</Btn></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? `Pedido ${open.code}` : ""}
        footer={open && <>
          {open.status !== "cancelled" && <Btn variant="danger" disabled={pending} onClick={() => change("cancelled")}>Cancelar pedido</Btn>}
          {open.status !== "pending" && <Btn variant="outline" disabled={pending} onClick={() => change("pending")}>Voltar a pendente</Btn>}
          {open.status !== "paid" && <Btn disabled={pending} onClick={() => change("paid")}>Confirmar pagamento</Btn>}
        </>}>
        {open && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center gap-2"><Badge status={open.status} /><span className="text-ink/60">{open.method === "pix" ? "Pix" : "Cartão (InfinitePay)"} · criado {fmtDateTime(open.created_at)}</span></div>
            {open.guest_reported_at && open.status === "pending" && <p className="rounded bg-amber-50 p-3 text-amber-900">O convidado informou que pagou em {fmtDateTime(open.guest_reported_at)}. Confira no extrato antes de confirmar.</p>}
            <div><p className="text-xs text-ink/50">Convidado</p><p>{open.buyer_name}{open.anonymous && " (pediu anonimato)"} {open.buyer_email && `· ${open.buyer_email}`} {open.buyer_phone && `· ${open.buyer_phone}`}</p></div>
            <ul className="divide-y divide-cafe/10 rounded border border-cafe/10 bg-white">
              {open.items.map((i) => <li key={i.id} className="flex justify-between px-3 py-2"><span>{i.quantity}× {i.name}</span><span>{brl(i.unit_price_cents * i.quantity)}</span></li>)}
              <li className="flex justify-between bg-cream/50 px-3 py-2 font-medium"><span>Total</span><span>{brl(open.total_cents)}</span></li>
            </ul>
            {open.message && <div><p className="text-xs text-ink/50">Mensagem</p><p className="whitespace-pre-line italic">“{open.message}”</p></div>}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Identificador da transação"><input className={inputCls} value={form.transaction_id} onChange={(e) => setForm({ ...form, transaction_id: e.target.value })} placeholder="E2E Pix ou NSU" /></Field>
              <Field label="Taxas (R$)" hint={open.method === "card" ? `Sugestão: ${feePercent}% configurado` : undefined}><input type="number" step="0.01" className={inputCls} value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} /></Field>
              <Field label="Notas internas" className="sm:col-span-2"><textarea rows={2} className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
            </div>
            <div>
              <p className="mb-1 text-xs text-ink/50">Histórico</p>
              <ul className="space-y-1 text-xs">
                {open.payments.map((p, i) => (
                  <li key={i} className="rounded bg-white px-2 py-1 ring-1 ring-cafe/10">
                    <span className="text-ink/50">{fmtDateTime(p.created_at)}</span> · {p.event}{p.transaction_id && ` · ${p.transaction_id}`}
                    {p.raw != null && <details className="mt-1"><summary className="cursor-pointer text-cafe">payload</summary><pre className="overflow-x-auto whitespace-pre-wrap text-[0.65rem]">{JSON.stringify(p.raw, null, 2)}</pre></details>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
