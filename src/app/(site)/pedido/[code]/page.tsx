import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { createServiceClient } from "@/lib/supabase/admin";
import { getSite } from "@/lib/data";
import { brl } from "@/lib/format";
import { getPaymentSettings, loadOrderForGuest } from "@/lib/orders";
import { Divider } from "@/components/site/Ornament";
import { OrderPayment } from "@/components/store/OrderPayment";

export const metadata = { title: "Seu presente", robots: { index: false, follow: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ code }, { t }] = await Promise.all([params, searchParams]);
  const found = await loadOrderForGuest(code, t);
  if (!found) notFound();
  const { order, items } = found;
  const [{ config }, ps] = await Promise.all([getSite(), getPaymentSettings()]);

  const qr = order.pix_payload ? await QRCode.toDataURL(order.pix_payload, { margin: 1, width: 560, color: { dark: "#2E241E", light: "#FFFFFF" } }) : null;

  let missingCents = 0;
  const cardLinks: { label: string; url: string; amount_cents: number }[] = [];
  if (order.method === "card") {
    const giftIds = items.filter((i) => i.gift_id).map((i) => i.gift_id!);
    const { data: gifts } = giftIds.length
      ? await createServiceClient().from("gifts").select("id,infinitepay_link").in("id", giftIds)
      : { data: [] as { id: string; infinitepay_link: string | null }[] };
    const linkOf = new Map((gifts ?? []).map((g) => [g.id, g.infinitepay_link]));
    let generic = 0;
    for (const it of items) {
      const link = it.gift_id ? linkOf.get(it.gift_id) : null;
      if (link) for (let q = 0; q < it.quantity; q++) cardLinks.push({ label: it.name, url: link, amount_cents: it.unit_price_cents });
      else generic += it.unit_price_cents * it.quantity;
    }
    if (generic > 0 && ps?.infinitepay_generic_link) cardLinks.push({ label: "Pagar no cartão", url: ps.infinitepay_generic_link, amount_cents: generic });
    if (generic > 0 && !ps?.infinitepay_generic_link) missingCents = generic;
  }

  return (
    <div className="container-x max-w-4xl pb-32 pt-36 sm:pt-44">
      <div className="text-center">
        <p className="eyebrow">Pedido {order.code}</p>
        <h1 className="mt-4 font-script text-6xl text-cafe sm:text-7xl">Muito obrigado{order.anonymous ? "" : `, ${order.buyer_name.split(" ")[0]}`}!</h1>
        <Divider className="mt-6" />
        <p className="mx-auto mt-6 max-w-xl font-serif text-xl text-ink/75">{config.gifts.thanks}</p>
      </div>

      <section className="mt-14 border-y border-cafe/15 py-6">
        <ul className="divide-y divide-cafe/10">
          {items.map((it) => (
            <li key={it.id} className="flex justify-between gap-4 py-3 font-serif text-lg">
              <span>{it.quantity}× {it.name}</span><span className="text-cafe">{brl(it.unit_price_cents * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="eyebrow text-cafe">Total</span><span className="font-display text-3xl text-cafe">{brl(order.total_cents)}</span>
        </div>
        {order.message && <p className="mt-6 border-l border-gold/50 pl-4 font-serif text-lg italic text-ink/70">“{order.message}”</p>}
      </section>

      <section className="mt-14">
        <OrderPayment
          code={order.code} token={order.public_token} method={order.method} status={order.status}
          reported={Boolean(order.guest_reported_at)} total_cents={order.total_cents} pixPayload={order.pix_payload} qr={qr}
          receiver={ps?.pix_receiver_name ?? ""}
          instructions={(order.method === "pix" ? ps?.pix_instructions : ps?.card_instructions) ?? ""}
          cardLinks={cardLinks} missingCents={missingCents} thanks={config.gifts.thanks}
        />
      </section>
      <p className="no-print mt-12 text-center font-serif text-base italic text-ink/55">Guarde este link para acompanhar o status do seu presente.</p>
    </div>
  );
}
