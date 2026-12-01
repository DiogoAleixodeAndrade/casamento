import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type AdminUser = { id: string; email: string; role: "owner" | "editor"; name: string | null };

export async function getAdmin(): Promise<AdminUser | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("admins").select("role,name,email").eq("user_id", user.id).maybeSingle();
  if (!data) return null;
  return { id: user.id, email: data.email ?? user.email ?? "", role: data.role, name: data.name };
}

/** Garante sessão de administrador; redireciona para o login caso contrário. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** Para server actions: lança erro em vez de redirecionar. */
export async function assertAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Não autorizado");
  const supabase = await createClient();
  return { admin, supabase };
}
