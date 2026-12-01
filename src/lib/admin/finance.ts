"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "../auth";

const schema = z.object({
  id: z.string().uuid(), status: z.enum(["pending", "paid", "cancelled"]),
  transaction_id: z.string().trim().max(120).optional(), fee_cents: z.number().int().min(0).max(100_000_000).optional(),
  note: z.string().max(1000).optional(),
});

/** Confirmação manual feita pelos noivos após conferir o extrato. */
export async function setOrderStatus(input: z.infer<typeof schema>) {
  const { supabase } = await assertAdmin();
  const p = schema.safeParse(input);
  if (!p.success) return { ok: false as const, error: "Dados inválidos" };
  const { error } = await supabase.rpc("set_order_status", {
    p_order: p.data.id, p_status: p.data.status, p_transaction_id: p.data.transaction_id ?? null,
    p_fee_cents: p.data.fee_cents ?? null, p_note: p.data.note ?? null,
  });
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/admin", "layout");
  revalidatePath("/presentes");
  return { ok: true as const };
}
