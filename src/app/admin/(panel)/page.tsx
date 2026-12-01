import Link from "next/link";
import { CalendarHeart, Gift, MessageSquareHeart, Users, Wallet, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mergeConfig } from "@/lib/defaults";
import { brl, fmtDateTime } from "@/lib/format";
import { PageHeader, Panel, Stat } from "@/components/admin/ui";
import { FinanceChart, RsvpBar } from "@/components/admin/Charts";

export default async function Dashboard() {
  const sb = await createClient();
  const [settings, guests, orders, items, msgs, activity] = await Promise.all([
    sb.from("site_settings").select("draft").eq("id", 1).maybeSingle(),
    sb.from("guests").select("attending,is_child,is_companion,name"),
    sb.from("orders").select("id,status,total_cents,net_cents,paid_at,created_at,guest_reported_at"),
    sb.from("order_items").select("quantity,order_id"),
    sb.from("messages").select("status"),
    sb.from("activity_log").select("*").order("created_at", { ascending: false }).limit(12),
  ]);
  const config = mergeConfig(settings.data?.draft);
  const days = Math.max(0, Math.ceil((new Date(config.wedding.date).getTime() - Date.now()) / 86400000));

  const g = (guests.data ?? []).filter((x) => !(x.is_companion && !x.name && x.attending !== true));
  const yes = g.filter((x) => x.attending === true);
  const no = g.filter((x) => x.attending === false).length;
  const waiting = g.filter((x) => x.attending == null).length;
  const adults = yes.filter((x) => !x.is_child).length;
  const kids = yes.length - adults;

  const o = orders.data ?? [];
  const paid = o.filter((x) => x.status === "paid");
  const pending = o.filter((x) => x.status === "pending");
  const received = paid.reduce((a, x) => a + x.net_cents, 0);
  const paidIds = new Set(paid.map((x) => x.id));
  const giftsBought = (items.data ?? []).filter((i) => paidIds.has(i.order_id)).reduce((a, i) => a + i.quantity, 0);
  const reported = pending.filter((x) => x.guest_reported_at).length;

  // Recebido por semana (últimas 10 semanas)
  const weeks: { label: string; cents: number; start: number }[] = [];
  const now = new Date();
  for (let i = 9; i >= 0; i--) {
    const start = new Date(now.getTime() - (i + 1) * 7 * 86400000);
    weeks.push({ label: start.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), cents: 0, start: start.getTime() });
  }
  for (const p of paid) {
    const t = new Date(p.paid_at ?? p.created_at).getTime();
    const w = [...weeks].reverse().find((x) => t >= x.start);
    if (w) w.cents += p.net_cents;
  }

  return (
    <>
      <PageHeader title={`Olá, ${config.couple.bride} & ${config.couple.groom}`} description="Visão geral do casamento em tempo real." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Faltam" value={`${days} dias`} hint={config.wedding.dateLabel} icon={<CalendarHeart size={16} />} />
        <Stat label="Convidados" value={g.length} hint={`${yes.length} confirmados · ${adults} adultos · ${kids} crianças`} icon={<Users size={16} />} />
        <Stat label="Recebido" value={brl(received)} hint={`${paid.length} pagamento(s) confirmado(s)`} icon={<Wallet size={16} />} />
        <Stat label="Pendentes" value={pending.length} hint={`${brl(pending.reduce((a, x) => a + x.total_cents, 0))}${reported ? ` · ${reported} avisaram que pagaram` : ""}`} icon={<Clock size={16} />} />
        <Stat label="Presenças" value={yes.length} hint={`${no} ausência(s) · ${waiting} sem resposta`} />
        <Stat label="Presentes" value={giftsBought} hint="itens pagos" icon={<Gift size={16} />} />
        <Stat label="Recados" value={(msgs.data ?? []).length} hint={`${(msgs.data ?? []).filter((m) => m.status === "pending").length} aguardando aprovação`} icon={<MessageSquareHeart size={16} />} />
        <Stat label="Ticket médio" value={paid.length ? brl(Math.round(received / paid.length)) : "—"} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Recebido por semana" className="lg:col-span-2" actions={<Link href="/admin/financeiro" className="text-xs text-cafe underline">Financeiro</Link>}>
          <FinanceChart data={weeks.map(({ label, cents }) => ({ label, cents }))} />
        </Panel>
        <Panel title="Confirmações de presença" actions={<Link href="/admin/convidados" className="text-xs text-cafe underline">Convidados</Link>}>
          <RsvpBar yes={yes.length} no={no} waiting={waiting} />
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded border border-cafe/10 p-3"><p className="text-xs text-ink/50">Adultos</p><p className="font-display text-2xl text-cafe">{adults}</p></div>
            <div className="rounded border border-cafe/10 p-3"><p className="text-xs text-ink/50">Crianças</p><p className="font-display text-2xl text-cafe">{kids}</p></div>
          </div>
        </Panel>
      </div>
      <Panel title="Atividades recentes" className="mt-6">
        {(activity.data ?? []).length === 0 ? <p className="text-sm text-ink/50">Nenhuma atividade ainda.</p> : (
          <ul className="divide-y divide-cafe/10 text-sm">
            {(activity.data ?? []).map((a) => (
              <li key={a.id} className="flex justify-between gap-4 py-2">
                <span className="text-ink/80">{a.text}</span>
                <span className="shrink-0 text-xs text-ink/45">{fmtDateTime(a.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
