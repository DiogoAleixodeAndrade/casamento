"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, GripVertical, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deleteRow, reorderRows, saveRow } from "@/lib/admin/actions";
import { Btn, Drawer, Empty, inputCls, useToast } from "./ui";
import { FormGrid, type FieldDef } from "./fields";

type Row = Record<string, unknown> & { id: string };

export function EntityManager({
  table, rows: initial, fields, defaults, title, render, searchKeys, reorder = true, visibleKey = "visible", newLabel = "Adicionar", extraActions,
}: {
  table: string; rows: Row[]; fields: FieldDef[]; defaults: Record<string, unknown>; title: (r: Row) => string;
  render?: (r: Row) => React.ReactNode; searchKeys?: string[]; reorder?: boolean; visibleKey?: string | null; newLabel?: string;
  extraActions?: (r: Row) => React.ReactNode;
}) {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [editing, setEditing] = useState<{ id: string | null; values: Record<string, unknown> } | null>(null);
  const [q, setQ] = useState("");
  const [drag, setDrag] = useState<number | null>(null);
  const [pending, start] = useTransition();

  const filtered = useMemo(() => {
    if (!q || !searchKeys) return rows;
    const n = q.toLowerCase();
    return rows.filter((r) => searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(n)));
  }, [rows, q, searchKeys]);

  function openNew() {
    setEditing({ id: null, values: { ...defaults, sort_order: rows.length + 1 } });
  }
  function openEdit(r: Row) {
    const values: Record<string, unknown> = {};
    for (const f of fields) values[f.name] = r[f.name];
    setEditing({ id: r.id, values });
  }
  function save() {
    if (!editing) return;
    start(async () => {
      const payload = { ...editing.values };
      if (table === "godparent_couples" && !payload.slug) {
        payload.slug = `${payload.godmother_name ?? ""}-e-${payload.godfather_name ?? ""}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      }
      if (!editing.id && reorder) payload.sort_order = rows.length + 1;
      const res = await saveRow(table, editing.id, payload);
      if (!res.ok) return toast("error", res.error);
      toast("ok", "Salvo com sucesso.");
      setEditing(null);
      router.refresh();
      if (editing.id) setRows((rs) => rs.map((r) => (r.id === editing.id ? { ...r, ...payload } : r)));
      else if (res.data) setRows((rs) => [...rs, { ...payload, id: res.data!.id } as Row]);
    });
  }
  function remove(r: Row) {
    if (!confirm(`Excluir “${title(r)}”? Esta ação não pode ser desfeita.`)) return;
    start(async () => {
      const res = await deleteRow(table, r.id);
      if (!res.ok) return toast("error", res.error);
      setRows((rs) => rs.filter((x) => x.id !== r.id));
      toast("ok", "Excluído.");
      router.refresh();
    });
  }
  function toggleVisible(r: Row) {
    if (!visibleKey) return;
    const v = !r[visibleKey];
    setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, [visibleKey]: v } : x)));
    start(async () => {
      const res = await saveRow(table, r.id, { [visibleKey]: v });
      if (!res.ok) toast("error", res.error);
    });
  }
  function move(from: number, to: number) {
    if (to < 0 || to >= rows.length || from === to) return;
    const next = [...rows];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    setRows(next);
    start(async () => {
      const res = await reorderRows(table, next.map((r) => r.id));
      if (!res.ok) toast("error", res.error);
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {searchKeys ? (
          <label className="relative block sm:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input className={`${inputCls} pl-8`} placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        ) : <span />}
        <Btn onClick={openNew}><Plus size={16} /> {newLabel}</Btn>
      </div>
      {filtered.length === 0 ? <Empty>Nenhum item cadastrado.</Empty> : (
        <ul className="divide-y divide-cafe/10 overflow-hidden rounded-md border border-cafe/10 bg-white">
          {filtered.map((r) => {
            const idx = rows.indexOf(r);
            return (
              <li key={r.id}
                draggable={reorder && !q}
                onDragStart={() => setDrag(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (drag != null) move(drag, idx); setDrag(null); }}
                className={`flex items-center gap-3 px-3 py-2.5 ${drag === idx ? "opacity-40" : ""}`}>
                {reorder && !q && (
                  <div className="flex flex-col items-center text-ink/30">
                    <button className="text-[0.6rem] hover:text-cafe" onClick={() => move(idx, idx - 1)} aria-label="Subir">▲</button>
                    <GripVertical size={14} className="cursor-grab" />
                    <button className="text-[0.6rem] hover:text-cafe" onClick={() => move(idx, idx + 1)} aria-label="Descer">▼</button>
                  </div>
                )}
                <div className="min-w-0 flex-1">{render ? render(r) : <span className="text-sm">{title(r)}</span>}</div>
                <div className="flex shrink-0 items-center gap-1">
                  {extraActions?.(r)}
                  {visibleKey && (
                    <Btn variant="ghost" size="sm" onClick={() => toggleVisible(r)} title={r[visibleKey] ? "Ocultar" : "Exibir"}>
                      {r[visibleKey] ? <Eye size={15} /> : <EyeOff size={15} className="text-ink/40" />}
                    </Btn>
                  )}
                  <Btn variant="ghost" size="sm" onClick={() => openEdit(r)} aria-label="Editar"><Pencil size={15} /></Btn>
                  <Btn variant="ghost" size="sm" onClick={() => remove(r)} aria-label="Excluir"><Trash2 size={15} className="text-red-700" /></Btn>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Drawer open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Editar" : newLabel}
        footer={<><Btn variant="outline" onClick={() => setEditing(null)}>Cancelar</Btn><Btn onClick={save} disabled={pending}>{pending ? "Salvando…" : "Salvar"}</Btn></>}>
        {editing && (
          <FormGrid fields={fields} values={editing.values}
            onChange={(n, v) => setEditing((e) => (e ? { ...e, values: { ...e.values, [n]: v } } : e))} />
        )}
      </Drawer>
    </div>
  );
}
