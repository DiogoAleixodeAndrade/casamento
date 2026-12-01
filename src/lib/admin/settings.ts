"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "../auth";
import { createServiceClient } from "../supabase/admin";

const payment = z.object({
  pix_enabled: z.boolean(), pix_key: z.string().trim().max(140).nullable(),
  pix_key_type: z.enum(["email", "cpf", "cnpj", "phone", "random"]),
  pix_receiver_name: z.string().trim().max(60).nullable(), pix_receiver_city: z.string().trim().max(40).nullable(),
  pix_instructions: z.string().max(1000).nullable(), card_enabled: z.boolean(),
  infinitepay_handle: z.string().trim().max(80).nullable(),
  infinitepay_generic_link: z.string().trim().max(500).nullable().refine((v) => !v || v.startsWith("https://"), "O link deve começar com https://"),
  card_instructions: z.string().max(1000).nullable(), card_fee_percent: z.number().min(0).max(30),
  order_expiration_hours: z.number().int().min(1).max(720),
});

export async function savePaymentSettings(input: unknown) {
  const { supabase } = await assertAdmin();
  const p = payment.safeParse(input);
  if (!p.success) return { ok: false as const, error: p.error.issues.map((i) => `${i.path}: ${i.message}`).join("; ") };
  const { error } = await supabase.from("payment_settings").upsert({ id: 1, ...p.data });
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function listAdmins() {
  const { supabase } = await assertAdmin();
  const { data } = await supabase.from("admins").select("*").order("created_at");
  return data ?? [];
}

/** Somente owners. Cria (ou convida) o usuário no Supabase Auth e o registra como administrador. */
export async function addAdmin(email: string, name: string, role: "owner" | "editor", password?: string) {
  const { admin } = await assertAdmin();
  if (admin.role !== "owner") return { ok: false as const, error: "Somente proprietários podem adicionar administradores." };
  const e = z.string().email().safeParse(email.trim().toLowerCase());
  if (!e.success) return { ok: false as const, error: "E-mail inválido." };
  if (password && password.length < 10) return { ok: false as const, error: "A senha deve ter pelo menos 10 caracteres." };
  const svc = createServiceClient();
  let userId: string | undefined;
  if (password) {
    const { data, error } = await svc.auth.admin.createUser({ email: e.data, password, email_confirm: true });
    if (error && !error.message.includes("already")) return { ok: false as const, error: error.message };
    userId = data?.user?.id;
  } else {
    const { data, error } = await svc.auth.admin.inviteUserByEmail(e.data);
    if (error && !error.message.includes("already")) return { ok: false as const, error: error.message };
    userId = data?.user?.id;
  }
  if (!userId) {
    const { data } = await svc.auth.admin.listUsers({ perPage: 1000 });
    userId = data.users.find((u) => u.email?.toLowerCase() === e.data)?.id;
  }
  if (!userId) return { ok: false as const, error: "Não foi possível localizar o usuário." };
  const { error } = await svc.from("admins").upsert({ user_id: userId, email: e.data, name, role });
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/configuracoes");
  return { ok: true as const };
}

export async function removeAdmin(userId: string) {
  const { admin, supabase } = await assertAdmin();
  if (admin.role !== "owner") return { ok: false as const, error: "Somente proprietários podem remover administradores." };
  if (userId === admin.id) return { ok: false as const, error: "Você não pode remover a si mesmo." };
  const { error } = await supabase.from("admins").delete().eq("user_id", userId);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin/configuracoes");
  return { ok: true as const };
}
