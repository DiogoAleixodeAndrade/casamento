"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { readSheet } from "read-excel-file/browser";
import { Copy, Download, MessageCircle, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import type { Guest, GuestGroup } from "@/lib/types";
import { deleteGroup, importGuests, saveGroup, setGuestAttendance } from "@/lib/admin/guests";
import { fmtDateTime } from "@/lib/format";
import { Badge, Btn, Drawer, Empty, Field, inputCls, Toggle, useToast } from "../ui";

type G = GuestGroup & { guests: Guest[] };
type EditGuest = Partial<Guest> & { name: string; is_primary: boolean; is_companion: boolean; is_child: boolean; attending: boolean | null; dietary: string; notes: string };

const statusOf = (a: boolean | null) => (a === true ? "yes" : a === false ? "no" : "waiting");

function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = name;
  a.click();
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const truthy = (v: unknown) => ["sim", "s", "x", "1", "true", "yes", "verdadeiro"].includes(norm(String(v ?? "")));

export function GuestsAdmin({ groups: initial, base, deadline }: { groups: G[]; base: string; deadline: string }) {
  const [groups] = useState(initial);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | "yes" | "no" | "waiting">("all");
  const [dietOnly, setDietOnly] = useState(false);
  const [edit, setEdit] = useState<{ id: string | null; group: Partial<GuestGroup>; guests: EditGuest[] } | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  const filtered = useMemo(() => groups.filter((g) => {
    const n = norm(q);
    if (n && !norm(g.name + " " + g.code + " " + g.guests.map((x) => x.name).join(" ")).includes(n)) return false;
    if (status !== "all" && !g.guests.some((x) => statusOf(x.attending) === status)) return false;
    if (dietOnly && !g.guests.some((x) => x.dietary)) return false;
    return true;
  }), [groups, q, status, dietOnly]);

  const all = groups.flatMap((g) => g.guests);
  const yes = all.filter((x) => x.attending === true);
  const link = (g: G) => `${base}/rsvp/${g.token}`;

  function openNew() {
    setEdit({ id: null, group: { name: "", code: "", max_people: 2, children_allowed: false, phone: "", notes: "" },
      guests: [{ name: "", is_primary: true, is_companion: false, is_child: false, attending: null, dietary: "", notes: "" }] });
  }
  function openEdit(g: G) {
    setEdit({ id: g.id, group: { name: g.name, code: g.code, max_people: g.max_people, children_allowed: g.children_allowed, phone: g.phone ?? "", notes: g.notes },
      guests: g.guests.map((x) => ({ ...x })) });
  }
  function save() {
    if (!edit) return;
    start(async () => {
      const r = await saveGroup(edit.id, edit.group, edit.guests);
      if (!r.ok) return toast("error", r.error);
      toast("ok", "Convite salvo.");
      setEdit(null);
      router.refresh();
      setTimeout(() => location.reload(), 300);
    });
  }
  function remove(g: G) {
    if (!confirm(`Excluir o convite "${g.name}" e todos os seus convidados?`)) return;
    start(async () => {
      const r = await deleteGroup(g.id);
      if (!r.ok) return toast("error", r.error);
      toast("ok", "Convite excluído.");
      location.reload();
    });
  }
  function exportList() {
    const rows: (string | number)[][] = [["Convite", "Código", "Nome", "Tipo", "Presença", "Restrição alimentar", "Observações do convite", "Respondido em", "Link"]];
    for (const g of groups) for (const x of g.guests) rows.push([
      g.name, g.code, x.name || "(acompanhante a definir)", x.is_child ? "Criança" : x.is_companion ? "Acompanhante" : "Adulto",
      x.attending === true ? "Confirmado" : x.attending === false ? "Ausente" : "Pendente", x.dietary, g.message || g.notes, fmtDateTime(x.responded_at), link(g),
    ]);
    downloadCsv(`convidados-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  }

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[["Convites", groups.length], ["Pessoas", all.length], ["Confirmados", yes.length], ["Ausentes", all.filter((x) => x.attending === false).length], ["Com restrição", yes.filter((x) => x.dietary).length]].map(([l, v]) => (
          <div key={l} className="rounded-md border border-cafe/10 bg-white p-3"><p className="text-xs text-ink/50">{l}</p><p className="font-display text-2xl text-cafe">{v}</p></div>
        ))}
      </div>
      <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center">
        <label className="relative block lg:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input className={`${inputCls} pl-8`} placeholder="Buscar nome ou código" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className={`${inputCls} lg:w-48`} value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="all">Todos os status</option><option value="yes">Confirmados</option><option value="no">Ausentes</option><option value="waiting">Pendentes</option>
        </select>
        <Toggle checked={dietOnly} onChange={setDietOnly} label="Só restrições alimentares" />
        <div className="flex gap-2 lg:ml-auto">
          <Btn variant="outline" onClick={() => setImportOpen(true)}><Upload size={16} /> Importar</Btn>
          <Btn variant="outline" onClick={exportList}><Download size={16} /> Exportar</Btn>
          <Btn onClick={openNew}><Plus size={16} /> Novo convite</Btn>
        </div>
      </div>
      {deadline && <p className="mb-3 text-xs text-ink/50">Prazo de confirmação: {fmtDateTime(deadline)} (altere em Site & aparência › RSVP).</p>}

      {filtered.length === 0 ? <Empty>Nenhum convite encontrado.</Empty> : (
        <div className="space-y-3">
          {filtered.map((g) => (
            <div key={g.id} className="overflow-hidden rounded-md border border-cafe/10 bg-white">
              <div className="flex flex-wrap items-center gap-2 border-b border-cafe/10 bg-cream/40 px-3 py-2">
                <p className="font-medium">{g.name}</p>
                <span className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-cafe ring-1 ring-cafe/10">{g.code}</span>
                <span className="text-xs text-ink/50">até {g.max_people} pessoa(s){g.children_allowed ? " · crianças permitidas" : ""}</span>
                {g.responded_at && <span className="text-xs text-ink/50">· respondeu {fmtDateTime(g.responded_at)}</span>}
                <div className="ml-auto flex items-center gap-1">
                  <Btn size="sm" variant="ghost" title="Copiar link" onClick={async () => { await navigator.clipboard.writeText(link(g)); toast("ok", "Link copiado."); }}><Copy size={14} /></Btn>
                  <a className="rounded-md px-2 py-1 text-cafe hover:bg-cream" target="_blank" rel="noopener noreferrer" title="WhatsApp"
                    href={`https://wa.me/${(g.phone ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(`Olá! Confirme sua presença no nosso casamento pelo link: ${link(g)}`)}`}><MessageCircle size={14} /></a>
                  <Btn size="sm" variant="ghost" onClick={() => openEdit(g)} aria-label="Editar"><Pencil size={14} /></Btn>
                  <Btn size="sm" variant="ghost" onClick={() => remove(g)} aria-label="Excluir"><Trash2 size={14} className="text-red-700" /></Btn>
                </div>
              </div>
              <ul className="divide-y divide-cafe/5 text-sm">
                {g.guests.map((x) => (
                  <li key={x.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                    <span className="min-w-[180px] flex-1">{x.name || <em className="text-ink/40">acompanhante a definir</em>}
                      {x.is_child && <span className="ml-2 text-xs text-gold">criança</span>}
                      {x.is_companion && <span className="ml-2 text-xs text-ink/40">acompanhante</span>}
                    </span>
                    {x.dietary && <span className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-800">{x.dietary}</span>}
                    <Badge status={statusOf(x.attending)} />
                    <select aria-label="Alterar presença" className="rounded border border-cafe/15 px-1 py-0.5 text-xs" defaultValue={statusOf(x.attending)}
                      onChange={(e) => start(async () => {
                        const r = await setGuestAttendance(x.id, e.target.value === "yes" ? true : e.target.value === "no" ? false : null);
                        if (r.ok) { toast("ok", "Presença atualizada."); router.refresh(); } else toast("error", r.error);
                      })}>
                      <option value="waiting">Pendente</option><option value="yes">Confirmado</option><option value="no">Ausente</option>
                    </select>
                  </li>
                ))}
              </ul>
              {g.message && <p className="border-t border-cafe/5 px-3 py-2 text-xs italic text-ink/60">“{g.message}”</p>}
            </div>
          ))}
        </div>
      )}

      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar convite" : "Novo convite"} wide
        footer={<><Btn variant="outline" onClick={() => setEdit(null)}>Cancelar</Btn><Btn onClick={save} disabled={pending}>{pending ? "Salvando…" : "Salvar"}</Btn></>}>
        {edit && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nome do convite / grupo familiar *"><input className={inputCls} value={edit.group.name ?? ""} onChange={(e) => setEdit({ ...edit, group: { ...edit.group, name: e.target.value } })} /></Field>
              <Field label="Código individual" hint="Vazio = gerado automaticamente"><input className={`${inputCls} uppercase`} value={edit.group.code ?? ""} onChange={(e) => setEdit({ ...edit, group: { ...edit.group, code: e.target.value } })} /></Field>
              <Field label="Máximo de pessoas"><input type="number" min={1} max={30} className={inputCls} value={edit.group.max_people ?? 1} onChange={(e) => setEdit({ ...edit, group: { ...edit.group, max_people: Number(e.target.value) } })} /></Field>
              <Field label="WhatsApp"><input className={inputCls} value={edit.group.phone ?? ""} onChange={(e) => setEdit({ ...edit, group: { ...edit.group, phone: e.target.value } })} /></Field>
              <div className="pt-6"><Toggle checked={Boolean(edit.group.children_allowed)} onChange={(v) => setEdit({ ...edit, group: { ...edit.group, children_allowed: v } })} label="Crianças autorizadas" /></div>
              <Field label="Observações internas" className="sm:col-span-2"><textarea rows={2} className={inputCls} value={edit.group.notes ?? ""} onChange={(e) => setEdit({ ...edit, group: { ...edit.group, notes: e.target.value } })} /></Field>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-cafe/80">Pessoas autorizadas ({edit.guests.length}/{edit.group.max_people})</p>
              <p className="mb-3 text-xs text-ink/50">O convidado só pode confirmar as pessoas listadas aqui. Marque “acompanhante” para uma vaga cujo nome o convidado preencherá.</p>
              <div className="space-y-2">
                {edit.guests.map((x, i) => {
                  const set = (p: Partial<EditGuest>) => setEdit({ ...edit, guests: edit.guests.map((y, j) => (j === i ? { ...y, ...p } : y)) });
                  return (
                    <div key={x.id ?? `n${i}`} className="grid grid-cols-12 items-center gap-2 rounded border border-cafe/10 bg-white p-2">
                      <input className={`${inputCls} col-span-12 sm:col-span-4`} placeholder={x.is_companion ? "Acompanhante (opcional)" : "Nome completo"} value={x.name} onChange={(e) => set({ name: e.target.value })} />
                      <select className={`${inputCls} col-span-4 sm:col-span-2`} value={statusOf(x.attending)} onChange={(e) => set({ attending: e.target.value === "yes" ? true : e.target.value === "no" ? false : null })}>
                        <option value="waiting">Pendente</option><option value="yes">Vai</option><option value="no">Não vai</option>
                      </select>
                      <input className={`${inputCls} col-span-8 sm:col-span-3`} placeholder="Restrição alimentar" value={x.dietary} onChange={(e) => set({ dietary: e.target.value })} />
                      <label className="col-span-5 flex items-center gap-1 text-xs sm:col-span-1"><input type="checkbox" checked={x.is_child} onChange={(e) => set({ is_child: e.target.checked })} /> Criança</label>
                      <label className="col-span-5 flex items-center gap-1 text-xs sm:col-span-1"><input type="checkbox" checked={x.is_companion} onChange={(e) => set({ is_companion: e.target.checked })} /> Acomp.</label>
                      <button className="col-span-2 justify-self-end text-red-700 sm:col-span-1" onClick={() => setEdit({ ...edit, guests: edit.guests.filter((_, j) => j !== i) })} aria-label="Remover"><X size={16} /></button>
                    </div>
                  );
                })}
              </div>
              <Btn variant="outline" size="sm" className="mt-2" disabled={edit.guests.length >= (edit.group.max_people ?? 1)}
                onClick={() => setEdit({ ...edit, guests: [...edit.guests, { name: "", is_primary: false, is_companion: false, is_child: false, attending: null, dietary: "", notes: "" }] })}>
                <Plus size={14} /> Adicionar pessoa
              </Btn>
            </div>
          </div>
        )}
      </Drawer>
      <ImportDrawer open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}

const HEADER_MAP: Record<string, string> = {
  convite: "convite", grupo: "convite", familia: "convite", "grupo familiar": "convite",
  nome: "nome", convidado: "nome", codigo: "codigo", "codigo do convite": "codigo",
  "max pessoas": "max_pessoas", max_pessoas: "max_pessoas", maximo: "max_pessoas", "quantidade maxima": "max_pessoas",
  crianca: "crianca", "e crianca": "crianca", acompanhante: "acompanhante", telefone: "telefone", whatsapp: "telefone", celular: "telefone",
};

function ImportDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();

  async function onFile(f: File | undefined) {
    setError(null);
    if (!f) return;
    let raw: Record<string, unknown>[] = [];
    if (/\.xlsx$/i.test(f.name)) {
      const sheet = await readSheet(f);
      const [head, ...body] = sheet;
      raw = body.map((r) => Object.fromEntries(head.map((h, i) => [String(h), r[i]])));
    } else {
      const text = await f.text();
      raw = Papa.parse<Record<string, unknown>>(text, { header: true, skipEmptyLines: true, delimiter: "" }).data;
    }
    const mapped = raw.map((r) => {
      const o: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(r)) {
        const key = HEADER_MAP[norm(k).replace(/[_-]/g, " ")] ?? HEADER_MAP[norm(k)];
        if (key) o[key] = v;
      }
      return {
        convite: String(o.convite ?? o.nome ?? "").trim(), nome: String(o.nome ?? "").trim(),
        codigo: o.codigo ? String(o.codigo).trim().toUpperCase() : undefined,
        max_pessoas: o.max_pessoas ? Number(o.max_pessoas) || undefined : undefined,
        crianca: truthy(o.crianca), acompanhante: truthy(o.acompanhante),
        telefone: o.telefone ? String(o.telefone) : undefined,
      };
    }).filter((r) => r.convite);
    if (!mapped.length) setError("Nenhuma linha reconhecida. Verifique se a planilha tem a coluna “convite” ou “nome”.");
    setRows(mapped);
  }

  return (
    <Drawer open={open} onClose={onClose} title="Importar convidados" wide
      footer={<><Btn variant="outline" onClick={onClose}>Cancelar</Btn>
        <Btn disabled={!rows.length || pending} onClick={() => start(async () => {
          const r = await importGuests(rows);
          if (!r.ok) return toast("error", r.error);
          toast("ok", `${r.created} convite(s) e ${r.people} pessoa(s) importados.`);
          location.reload();
        })}>{pending ? "Importando…" : `Importar ${rows.length} linha(s)`}</Btn></>}>
      <div className="space-y-4 text-sm">
        <p>Envie um arquivo <strong>.xlsx</strong> ou <strong>.csv</strong> com uma linha por pessoa. Colunas reconhecidas:</p>
        <ul className="list-disc pl-5 text-ink/70">
          <li><strong>convite</strong> (ou grupo/família) — pessoas com o mesmo valor ficam no mesmo convite</li>
          <li><strong>nome</strong> — vazio cria uma vaga de acompanhante</li>
          <li>codigo, max_pessoas, crianca (sim/não), acompanhante (sim/não), telefone — opcionais</li>
        </ul>
        <Btn variant="outline" size="sm" onClick={() => downloadCsv("modelo-convidados.csv", [["convite", "nome", "codigo", "max_pessoas", "crianca", "acompanhante", "telefone"], ["Família Souza", "Carlos Souza", "SOUZA1", "4", "não", "não", "21999999999"], ["Família Souza", "Ana Souza", "", "", "não", "não", ""], ["Família Souza", "Lia Souza", "", "", "sim", "não", ""]])}>
          <Download size={14} /> Baixar modelo
        </Btn>
        <input type="file" accept=".csv,.xlsx" onChange={(e) => onFile(e.target.files?.[0])} className="block" />
        {error && <p className="text-red-700">{error}</p>}
        {rows.length > 0 && (
          <div className="max-h-80 overflow-auto rounded border border-cafe/10 bg-white">
            <table className="w-full text-xs">
              <thead className="bg-cream text-left"><tr>{["Convite", "Nome", "Código", "Máx.", "Criança", "Acomp."].map((h) => <th key={h} className="px-2 py-1">{h}</th>)}</tr></thead>
              <tbody>{rows.slice(0, 100).map((r, i) => (
                <tr key={i} className="border-t border-cafe/5">
                  <td className="px-2 py-1">{String(r.convite)}</td><td className="px-2 py-1">{String(r.nome)}</td><td className="px-2 py-1">{String(r.codigo ?? "")}</td>
                  <td className="px-2 py-1">{String(r.max_pessoas ?? "")}</td><td className="px-2 py-1">{r.crianca ? "sim" : ""}</td><td className="px-2 py-1">{r.acompanhante ? "sim" : ""}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </Drawer>
  );
}
