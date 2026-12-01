"use server";
import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import { assertAdmin } from "../auth";

export async function regenerateCoupleToken(id: string) {
  const { supabase } = await assertAdmin();
  const token = randomBytes(24).toString("base64url").replace(/[-_]/g, "").slice(0, 32);
  const { error } = await supabase.from("godparent_couples").update({ access_token: token }).eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/", "layout");
  return { ok: true as const, token };
}
