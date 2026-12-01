import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import { createServiceClient } from "./supabase/admin";

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "0.0.0.0").trim();
}

export function hashIp(ip: string) {
  return createHash("sha256").update(`${process.env.APP_SECRET ?? "dev"}:${ip}`).digest("hex").slice(0, 32);
}

/** Retorna true se permitido. Em caso de falha do banco, permite (fail-open) para não bloquear convidados. */
export async function rateLimit(bucket: string, limit: number, windowSeconds: number) {
  const ipHash = hashIp(await clientIp());
  try {
    const { data, error } = await createServiceClient().rpc("rate_limit_hit", {
      p_key: `${bucket}:${ipHash}`, p_limit: limit, p_window_seconds: windowSeconds,
    });
    if (error) return true;
    return data === true;
  } catch {
    return true;
  }
}

/** Honeypot + tempo mínimo de preenchimento contra bots. */
export function looksLikeBot(form: { website?: string | null; startedAt?: number | null }) {
  if (form.website) return true;
  if (form.startedAt && Date.now() - form.startedAt < 2500) return true;
  return false;
}
