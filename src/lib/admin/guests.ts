"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "../auth";
import { TABLE_SCHEMAS } from "./schemas";

const guestIn = z.object({
  id: z.string().uuid().optional(), name: z.string().trim().max(120).default(""), is_primary: z.boolean().default(false),
  is_companion: z.boolean().default(false), is_child: z.boolean().default(false),
  attending: z.boolean().nullable().default(null), dietary: z.string().max(200).default(""), notes: z.string().max(500).default(""),
});

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export async function saveGroup(groupId: string | null, group: unknown, guests: unknown[]) {
  const { supabase } = await assertAdmin();
  const g = TABLE_SCHEMAS.guest_groups.safeParse({ ...(group as object), code: (group as { code?: string }).code || randomCode() });
  if (!g.success) return { ok: false as const, error: g.error.issues.map((i) => i.message).join("; ") };
  const list = z.array(guestIn).max(30).safeParse(guests);
  if (!list.success) return { ok: false as const, error: "Convidados inválidos" };
  const named = list.data.filter((x) => x.name || x.is_companion);
  if (named.length > g.data.max_people) return { ok: false as const, error: `Há ${named.length} pessoas cadastradas, mas o máximo do convite é ${g.data.max_people}.` };

  let id = groupId;
  if (id) {
    const { error } = await supabase.from("guest_groups").update(g.data).eq("id", id);
    if (error) return { ok: false as const, error: error.message.includes("duplicate") ? "Código já usado por outro convite." : error.message };
  } else {
    const { data, error } = await supabase.from("guest_groups").insert(g.data).select("id").single();
    if (error) return { ok: false as const, error: error.message.includes("duplicate") ? "Código já usado por outro convite." : error.message };
    id = data.id;
  }
  const { data: existing } = await supabase.from("guests").select("id").eq("group_id", id!);
  const keep = new Set(named.filter((x) => x.id).map((x) => x.id));
  const toDelete = (existing ?? []).map((e) => e.id).filter((e) => !keep.has(e));
  if (toDelete.length) await supabase.from("guests").delete().in("id", toDelete);
  for (const [i, x] of named.entries()) {
    const row = { ...x, group_id: id!, sort_order: i + 1, responded_at: x.attending === null ? null : new Date().toISOString() };
    const { id: gid, ...rest } = row;
    const { error } = gid ? await supabase.from("guests").update(rest).eq("id", gid) : await supabase.from("guests").insert(rest);
    if (error) return { ok: false as const, error: error.message };
  }
  revalidatePath("/admin/convidados");
  return { ok: true as const, id: id! };
}

export async function deleteGroup(id: string) {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from("guest_groups").delete().eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/convidados");
  return { ok: true as const };
}

export async function setGuestAttendance(id: string, attending: boolean | null) {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from("guests").update({ attending, responded_at: attending === null ? null : new Date().toISOString() }).eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/convidados");
  return { ok: true as const };
}

const importRow = z.object({
  convite: z.string().trim().min(1).max(160), nome: z.string().trim().max(120).default(""), codigo: z.string().trim().max(12).optional(),
  max_pessoas: z.number().int().min(1).max(30).optional(), crianca: z.boolean().default(false), acompanhante: z.boolean().default(false),
  telefone: z.string().trim().max(30).optional(), criancas_permitidas: z.boolean().optional(),
});

/** Importa linhas já normalizadas no navegador. Agrupa por "convite". */
export async function importGuests(rows: unknown[]) {
  const { supabase } = await assertAdmin();
  const parsed = z.array(importRow).max(3000).safeParse(rows);
  if (!parsed.success) return { ok: false as const, error: `Linha inválida: ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}` };
  const groups = new Map<string, z.infer<typeof importRow>[]>();
  for (const r of parsed.data) groups.set(r.convite, [...(groups.get(r.convite) ?? []), r]);
  let created = 0, people = 0;
  for (const [name, list] of groups) {
    const first = list.find((x) => x.codigo) ?? list[0];
    const max = Math.max(list.length, ...list.map((x) => x.max_pessoas ?? 0));
    const { data: g, error } = await supabase.from("guest_groups").insert({
      name, code: (first.codigo || randomCode()).toUpperCase(), max_people: max,
      children_allowed: list.some((x) => x.crianca || x.criancas_permitidas), phone: list.find((x) => x.telefone)?.telefone ?? null,
    }).select("id").single();
    if (error) return { ok: false as const, error: `Convite "${name}": ${error.message.includes("duplicate") ? "código duplicado" : error.message}`, created };
    const guests = list.map((x, i) => ({ group_id: g.id, name: x.nome, is_primary: i === 0, is_child: x.crianca, is_companion: x.acompanhante || !x.nome, sort_order: i + 1 }));
    // vagas extras até max_pessoas viram acompanhantes a nomear
    for (let k = guests.length; k < (first.max_pessoas ?? 0); k++) guests.push({ group_id: g.id, name: "", is_primary: false, is_child: false, is_companion: true, sort_order: k + 1 });
    const { error: e2 } = await supabase.from("guests").insert(guests);
    if (e2) return { ok: false as const, error: e2.message, created };
    created++;
    people += guests.length;
  }
  revalidatePath("/admin/convidados");
  return { ok: true as const, created, people };
}
