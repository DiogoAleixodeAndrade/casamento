"use server";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "../auth";
import { mergeConfig } from "../defaults";

export async function saveDraft(config: unknown) {
  const { supabase } = await assertAdmin();
  const json = JSON.stringify(config ?? {});
  if (json.length > 200_000) return { ok: false as const, error: "Configuração muito grande." };
  const clean = mergeConfig(JSON.parse(json));
  const { error } = await supabase.from("site_settings").update({ draft: clean }).eq("id", 1);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function publishSite() {
  const { supabase } = await assertAdmin();
  const { data, error } = await supabase.rpc("publish_site");
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true as const, publishedAt: data as string };
}

export async function discardDraft() {
  const { supabase } = await assertAdmin();
  const { data } = await supabase.from("site_settings").select("published").eq("id", 1).single();
  const pub = (data?.published ?? {}) as { config?: unknown; sections?: Record<string, unknown>[] };
  await supabase.from("site_settings").update({ draft: mergeConfig(pub.config) }).eq("id", 1);
  for (const s of pub.sections ?? []) {
    const { key, menu_label, title, subtitle, body, visible, in_menu, sort_order } = s;
    await supabase.from("sections").update({ menu_label, title, subtitle, body, visible, in_menu, sort_order }).eq("key", key as string);
  }
  revalidatePath("/admin/site");
  return { ok: true as const };
}
