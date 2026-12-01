import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { EventsManager } from "@/components/admin/managers/Simple";

export default async function Page() {
  const { data } = await (await createClient()).from("events").select("*").order("sort_order");
  return (
    <>
      <PageHeader title="Cerimônia & recepção" description="Horários e locais. Endereço geral, estacionamento e avisos ficam em Site & aparência › Local." />
      <EventsManager rows={data ?? []} />
    </>
  );
}
