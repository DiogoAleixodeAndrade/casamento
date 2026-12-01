import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/security";
import { fail, ok, parseBody } from "@/lib/http";
import { loadOrderForGuest } from "@/lib/orders";

/**
 * O convidado informa que pagou. Isso NÃO confirma o pagamento:
 * apenas registra o aviso para os noivos conferirem no extrato.
 */
const schema = z.object({ code: z.string().max(20), token: z.string().max(64) });

export async function POST(req: Request) {
  if (!(await rateLimit("order-report", 10, 600))) return fail("Aguarde alguns minutos.", 429);
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const found = await loadOrderForGuest(parsed.data.code, parsed.data.token);
  if (!found) return fail("Pedido não encontrado.", 404);
  if (found.order.status === "pending" && !found.order.guest_reported_at) {
    const db = createServiceClient();
    await db.from("orders").update({ guest_reported_at: new Date().toISOString() }).eq("id", found.order.id);
    await db.from("payments").insert({ order_id: found.order.id, provider: found.order.method, event: "guest_reported_payment" });
    await db.from("activity_log").insert({ kind: "payment", text: `Convidado informou pagamento do pedido ${found.order.code} (aguardando conferência)`, ref: found.order.id });
  }
  return ok();
}
