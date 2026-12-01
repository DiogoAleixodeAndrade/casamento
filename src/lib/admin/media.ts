"use server";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "../auth";

/** Exclusão segura: avisa se a URL ainda é usada no site antes de remover do Storage. */
export async function findMediaUsage(url: string) {
  const { supabase } = await assertAdmin();
  const checks = await Promise.all([
    supabase.from("site_settings").select("draft,published").eq("id", 1),
    supabase.from("timeline_items").select("id").eq("photo_url", url).limit(1),
    supabase.from("godparent_couples").select("id").eq("photo_url", url).limit(1),
    supabase.from("gifts").select("id").eq("image_url", url).limit(1),
    supabase.from("photos").select("id").eq("url", url).limit(1),
    supabase.from("events").select("id").contains("photos", [url]).limit(1),
    supabase.from("palettes").select("id").contains("reference_images", [url]).limit(1),
    supabase.from("manuals").select("id").contains("dress_reference_images", [url]).limit(1),
  ]);
  const names = ["Configurações do site", "Linha do tempo", "Padrinhos", "Presentes", "Galeria", "Eventos", "Paleta", "Manuais"];
  return names.filter((_, i) => (i === 0 ? JSON.stringify(checks[0].data ?? []).includes(url) : (checks[i].data?.length ?? 0) > 0));
}

export async function deleteMedia(id: string, force = false) {
  const { supabase } = await assertAdmin();
  const { data: m } = await supabase.from("media").select("*").eq("id", id).single();
  if (!m) return { ok: false as const, error: "Arquivo não encontrado" };
  if (!force) {
    const used = await findMediaUsage(m.url);
    if (used.length) return { ok: false as const, inUse: used, error: `Em uso em: ${used.join(", ")}` };
  }
  const { error } = await supabase.storage.from("media").remove([m.path]);
  if (error) return { ok: false as const, error: error.message };
  await supabase.from("media").delete().eq("id", id);
  revalidatePath("/admin/midia");
  return { ok: true as const };
}

/** Substitui o arquivo mantendo a mesma URL (mesmo caminho no Storage). */
export async function updateMediaMeta(id: string, alt: string) {
  const { supabase } = await assertAdmin();
  await supabase.from("media").update({ alt: alt.slice(0, 300) }).eq("id", id);
  return { ok: true as const };
}
