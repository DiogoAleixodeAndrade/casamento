import "server-only";
import { createServiceClient } from "./supabase/admin";
import { buildPixPayload } from "./pix";
import { safeEqual } from "./http";
import type { Order, OrderItem, PaymentSettings } from "./types";

export async function getPaymentSettings() {
  const { data } = await createServiceClient().from("payment_settings").select("*").eq("id", 1).maybeSingle();
  return data as PaymentSettings | null;
}

export function pixFor(order: Pick<Order, "code" | "total_cents">, ps: PaymentSettings) {
  if (!ps.pix_key) return null;
  return buildPixPayload({
    key: ps.pix_key, keyType: ps.pix_key_type, name: ps.pix_receiver_name ?? "", city: ps.pix_receiver_city ?? "",
    amountCents: order.total_cents, txid: order.code,
  });
}

/** Carrega um pedido somente se o token público confere. */
export async function loadOrderForGuest(code: string, token: string | undefined) {
  if (!token || !/^DD\d+$/.test(code)) return null;
  const db = createServiceClient();
  const { data: order } = await db.from("orders").select("*").eq("code", code).maybeSingle();
  if (!order || !safeEqual(order.public_token, token)) return null;
  const { data: items } = await db.from("order_items").select("*").eq("order_id", order.id);
  return { order: order as Order, items: (items ?? []) as OrderItem[] };
}

export const ORDER_ERRORS: Record<string, string> = {
  GIFT_UNAVAILABLE: "Um dos presentes não está mais disponível. Atualize a lista e tente novamente.",
  GIFT_SOLD_OUT: "Um dos presentes acabou de ser escolhido por outra pessoa. Ajuste a quantidade.",
  EMPTY_ORDER: "Seu carrinho está vazio.",
  MIN_CUSTOM_AMOUNT: "A contribuição livre mínima é de R$ 10,00.",
  INVALID_AMOUNT: "Valor inválido.",
  TOO_MANY_ITEMS: "Muitos itens em um só pedido.",
  INVALID_METHOD: "Forma de pagamento inválida.",
};
