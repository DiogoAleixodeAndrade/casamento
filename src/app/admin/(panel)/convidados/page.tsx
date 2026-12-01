import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { mergeConfig } from "@/lib/defaults";
import type { Guest, GuestGroup } from "@/lib/types";
import { PageHeader } from "@/components/admin/ui";
import { GuestsAdmin } from "@/components/admin/managers/Guests";

export default async function Page() {
  const sb = await createClient();
  const [{ data: groups }, { data: guests }, { data: s }] = await Promise.all([
    sb.from("guest_groups").select("*").order("name"),
    sb.from("guests").select("*").order("sort_order"),
    sb.from("site_settings").select("draft").eq("id", 1).maybeSingle(),
  ]);
  const config = mergeConfig(s?.draft);
  const byGroup = new Map<string, Guest[]>();
  for (const g of (guests ?? []) as Guest[]) byGroup.set(g.group_id, [...(byGroup.get(g.group_id) ?? []), g]);
  const data = ((groups ?? []) as GuestGroup[]).map((g) => ({ ...g, guests: byGroup.get(g.id) ?? [] }));
  return (
    <>
      <PageHeader title="Convidados & RSVP" description="Convites, grupos familiares, acompanhantes autorizados, presença e links individuais." />
      <GuestsAdmin groups={data} base={config.seo.siteUrl || env.siteUrl} deadline={config.rsvp.deadline} />
    </>
  );
}
