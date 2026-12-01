import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { TimelineManager } from "@/components/admin/managers/Simple";

export default async function Page() {
  const { data } = await (await createClient()).from("timeline_items").select("*").order("sort_order");
  return (
    <>
      <PageHeader title="Nossa história" description="Acontecimentos da linha do tempo. Arraste para reorganizar." />
      <TimelineManager rows={data ?? []} />
    </>
  );
}
