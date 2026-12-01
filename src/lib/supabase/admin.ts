import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "../env";

/**
 * Cliente com service role — ignora RLS. Usar SOMENTE no servidor, em rotas que
 * validam a entrada (pedidos, RSVP, recados, manuais com token).
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada");
  return createClient(env.supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
