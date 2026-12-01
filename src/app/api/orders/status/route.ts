import { fail, ok } from "@/lib/http";
import { loadOrderForGuest } from "@/lib/orders";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const found = await loadOrderForGuest(u.searchParams.get("code") ?? "", u.searchParams.get("t") ?? undefined);
  if (!found) return fail("Pedido não encontrado.", 404);
  return ok({ status: found.order.status, reported: Boolean(found.order.guest_reported_at) });
}
