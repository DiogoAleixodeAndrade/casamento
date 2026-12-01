import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/admin";
import { looksLikeBot, rateLimit } from "@/lib/security";
import { fail, ok, parseBody } from "@/lib/http";
import { getPaymentSettings, ORDER_ERRORS, pixFor } from "@/lib/orders";

// O cliente envia apenas IDs e quantidades. Preços são SEMPRE lidos do banco em place_order().
const schema = z.object({
  buyer_name: z.string().trim().min(2, "Informe seu nome.").max(100),
  buyer_email: z.string().trim().email("E-mail inválido.").max(120).optional().or(z.literal("")).nullable(),
  buyer_phone: z.string().trim().max(30).optional().nullable(),
  message: z.string().trim().max(1000).optional().nullable(),
  anonymous: z.boolean().default(false),
  method: z.enum(["pix", "card"]),
  items: z.array(z.object({ gift_id: z.string().uuid(), quantity: z.number().int().min(1).max(50) })).max(30),
  custom_cents: z.number().int().min(0).max(10_000_000).default(0),
  consent: z.literal(true, { errorMap: () => ({ message: "Confirme o uso dos dados para continuar." }) }),
  website: z.string().optional().nullable(),
  startedAt: z.number().optional(),
});

export async function POST(req: Request) {
  if (!(await rateLimit("orders", 10, 900))) return fail("Muitos pedidos em sequência. Aguarde alguns minutos.", 429);
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const b = parsed.data;
  if (looksLikeBot(b)) return fail("Não foi possível concluir.", 400);

  const ps = await getPaymentSettings();
  if (!ps) return fail("Pagamentos não configurados.", 503);
  if (b.method === "pix" && !(ps.pix_enabled && ps.pix_key)) return fail("Pix indisponível no momento.", 400);
  if (b.method === "card" && !ps.card_enabled) return fail("Cartão indisponível no momento.", 400);

  // Agrupa itens repetidos
  const merged = new Map<string, number>();
  for (const it of b.items) merged.set(it.gift_id, (merged.get(it.gift_id) ?? 0) + it.quantity);

  const db = createServiceClient();
  const { data: order, error } = await db.rpc("place_order", {
    p_buyer_name: b.buyer_name, p_buyer_email: b.buyer_email ?? "", p_buyer_phone: b.buyer_phone ?? "",
    p_message: b.message ?? "", p_anonymous: b.anonymous, p_method: b.method,
    p_items: Array.from(merged, ([gift_id, quantity]) => ({ gift_id, quantity })), p_custom_cents: b.custom_cents,
  });
  if (error || !order) {
    const code = Object.keys(ORDER_ERRORS).find((k) => error?.message?.includes(k));
    return fail(code ? ORDER_ERRORS[code] : "Não foi possível registrar o pedido.", code ? 409 : 500);
  }

  if (b.method === "pix") {
    const payload = pixFor(order, ps);
    await db.from("orders").update({ pix_payload: payload }).eq("id", order.id);
  }
  return ok({ code: order.code, token: order.public_token });
}
