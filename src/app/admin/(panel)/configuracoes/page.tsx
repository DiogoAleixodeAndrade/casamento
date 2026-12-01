import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { mergeConfig } from "@/lib/defaults";
import { env } from "@/lib/env";
import type { PaymentSettings } from "@/lib/types";
import { PageHeader } from "@/components/admin/ui";
import { SettingsAdmin } from "@/components/admin/managers/Settings";

const EMPTY: PaymentSettings = {
  id: 1, pix_enabled: true, pix_key: "", pix_key_type: "email", pix_receiver_name: "", pix_receiver_city: "", pix_instructions: "",
  card_enabled: true, infinitepay_handle: "", infinitepay_generic_link: null, card_instructions: "", card_fee_percent: 0, order_expiration_hours: 72,
};

export default async function Page() {
  const me = await requireAdmin();
  const sb = await createClient();
  const [{ data: ps }, { data: s }, { data: admins }] = await Promise.all([
    sb.from("payment_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("site_settings").select("draft").eq("id", 1).maybeSingle(),
    sb.from("admins").select("*").order("created_at"),
  ]);
  const config = mergeConfig(s?.draft);
  const base = config.seo.siteUrl || env.siteUrl;
  return (
    <>
      <PageHeader title="Configurações" description="Pagamentos, SEO, domínio, privacidade, administradores, senha, backup e manutenção." />
      <SettingsAdmin payments={(ps as PaymentSettings) ?? EMPTY} config={config} admins={admins ?? []} me={{ id: me.id, role: me.role }}
        webhookUrl={`${base}/api/webhooks/infinitepay?secret=<INFINITEPAY_WEBHOOK_SECRET>`} />
    </>
  );
}
