import { createServiceClient } from "@/lib/supabase/admin";
import { fail, ok, safeEqual } from "@/lib/http";

/**
 * Recebe notificações da InfinitePay.
 *
 * Segurança: exige ?secret=INFINITEPAY_WEBHOOK_SECRET na URL cadastrada.
 * Por decisão de projeto, este endpoint NÃO confirma pagamentos automaticamente:
 * o formato do payload deve ser validado contra a documentação oficial da InfinitePay
 * antes de ativar a confirmação automática (ver README, seção "InfinitePay").
 * Cada notificação é registrada em `payments` e aparece no painel financeiro para conferência.
 */
export async function POST(req: Request) {
  const expected = process.env.INFINITEPAY_WEBHOOK_SECRET;
  const secret = new URL(req.url).searchParams.get("secret") ?? "";
  if (!expected || !safeEqual(secret, expected)) return fail("unauthorized", 401);

  const text = await req.text();
  if (text.length > 100_000) return fail("payload too large", 413);
  let raw: unknown = text;
  try {
    raw = JSON.parse(text);
  } catch {
    /* mantém texto bruto */
  }

  const db = createServiceClient();
  const match = text.match(/\bDD\d{4,}\b/);
  let orderId: string | null = null;
  if (match) {
    const { data } = await db.from("orders").select("id").eq("code", match[0]).maybeSingle();
    orderId = data?.id ?? null;
  }
  await db.from("payments").insert({ order_id: orderId, provider: "infinitepay", event: "webhook_received", raw });
  await db.from("activity_log").insert({
    kind: "payment",
    text: `Notificação InfinitePay recebida${match ? ` (pedido ${match[0]})` : ""} — conferir no financeiro`,
    ref: orderId,
  });
  return ok({ received: true });
}
