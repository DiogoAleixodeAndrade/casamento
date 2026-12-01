"use server";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "../auth";
import { isTable, TABLE_SCHEMAS } from "./schemas";

export type ActionResult<T = unknown> = { ok: true; data?: T } | { ok: false; error: string };

function friendly(msg: string) {
  if (msg.includes("duplicate key")) return "Já existe um registro com esse identificador (slug/código).";
  if (msg.includes("violates foreign key")) return "Este item está em uso por outro registro.";
  if (msg.includes("row-level security")) return "Sem permissão.";
  return msg;
}

function refresh() {
  revalidatePath("/", "layout");
}

/** Cria (sem id) ou atualiza (com id) um registro de uma tabela permitida. */
export async function saveRow(table: string, id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  try {
    if (!isTable(table)) return { ok: false, error: "Tabela inválida" };
    const { supabase } = await assertAdmin();
    const schema = TABLE_SCHEMAS[table];
    const parsed = (id ? (schema as unknown as { partial: () => typeof schema }).partial() : schema).safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
    const pk = table === "sections" ? "key" : "id";
    const q = id
      ? supabase.from(table).update(parsed.data as Record<string, unknown>).eq(pk, id).select(pk).single()
      : supabase.from(table).insert(parsed.data as Record<string, unknown>).select(pk).single();
    const { data, error } = await q;
    if (error) return { ok: false, error: friendly(error.message) };
    refresh();
    return { ok: true, data: { id: (data as Record<string, string>)[pk] } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro" };
  }
}

export async function deleteRow(table: string, id: string): Promise<ActionResult> {
  try {
    if (!isTable(table) || table === "sections") return { ok: false, error: "Tabela inválida" };
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return { ok: false, error: friendly(error.message) };
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro" };
  }
}

export async function reorderRows(table: string, ids: string[]): Promise<ActionResult> {
  try {
    if (!isTable(table)) return { ok: false, error: "Tabela inválida" };
    const { supabase } = await assertAdmin();
    const pk = table === "sections" ? "key" : "id";
    const results = await Promise.all(ids.map((id, i) => supabase.from(table).update({ sort_order: i + 1 }).eq(pk, id)));
    const err = results.find((r) => r.error);
    if (err?.error) return { ok: false, error: friendly(err.error.message) };
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro" };
  }
}

export async function bulkUpdate(table: string, ids: string[], patch: Record<string, unknown>): Promise<ActionResult> {
  try {
    if (!isTable(table)) return { ok: false, error: "Tabela inválida" };
    const { supabase } = await assertAdmin();
    const parsed = (TABLE_SCHEMAS[table] as unknown as { partial: () => { safeParse: (v: unknown) => { success: boolean; data?: unknown } } }).partial().safeParse(patch);
    if (!parsed.success) return { ok: false, error: "Dados inválidos" };
    const { error } = await supabase.from(table).update(parsed.data as object).in("id", ids);
    if (error) return { ok: false, error: friendly(error.message) };
    refresh();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro" };
  }
}
