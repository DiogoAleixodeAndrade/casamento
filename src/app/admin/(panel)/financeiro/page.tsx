import { createClient } from "@/lib/supabase/server";
import type { Order, OrderItem } from "@/lib/types";
import { PageHeader, Panel } from "@/components/admin/ui";
import { FinanceAdmin } from "@/components/admin/managers/Finance";
import { fmtDateTime } from "@/lib/format";

export default async function Page() {
  const sb = await createClient();
  const [{ data: orders }, { data: items }, { data: payments }, { data: ps }] = await Promise.all([
    sb.from("orders").select("*").order("created_at", { ascending: false }).limit(2000),
    sb.from("order_items").select("*"),
    sb.from("payments").select("order_id,event,created_at,raw,transaction_id,provider").order("created_at"),
    sb.from("payment_settings").select("card_fee_percent").eq("id", 1).maybeSingle(),
  ]);
  const itemsBy = new Map<string, OrderItem[]>();
  for (const i of (items ?? []) as OrderItem[]) itemsBy.set(i.order_id, [...(itemsBy.get(i.order_id) ?? []), i]);
  const payBy = new Map<string, { event: string; created_at: string; raw: unknown; transaction_id: string | null }[]>();
  for (const p of payments ?? []) if (p.order_id) payBy.set(p.order_id, [...(payBy.get(p.order_id) ?? []), p]);
  const data = ((orders ?? []) as Order[]).map((o) => ({ ...o, items: itemsBy.get(o.id) ?? [], payments: payBy.get(o.id) ?? [] }));
  const orphan = (payments ?? []).filter((p) => !p.order_id && p.provider === "infinitepay");
  return (
    <>
      <PageHeader title="Financeiro" description="Pedidos, confirmação manual de Pix/cartão, taxas e relatórios. Confirme apenas após conferir o extrato." />
      <FinanceAdmin orders={data} feePercent={Number(ps?.card_fee_percent ?? 0)} />
      {orphan.length > 0 && (
        <Panel title="Notificações InfinitePay sem pedido identificado" className="mt-6">
          <ul className="space-y-1 text-xs">
            {orphan.map((p, i) => <li key={i}><details><summary className="cursor-pointer">{fmtDateTime(p.created_at)} · {p.event}</summary><pre className="whitespace-pre-wrap">{JSON.stringify(p.raw, null, 2)}</pre></details></li>)}
          </ul>
        </Panel>
      )}
    </>
  );
}
