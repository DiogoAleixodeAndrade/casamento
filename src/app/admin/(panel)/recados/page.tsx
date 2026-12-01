import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { MessagesList } from "@/components/admin/managers/Simple";

export default async function Page() {
  const { data } = await (await createClient()).from("messages").select("id,author,body,status,created_at")
    .order("status", { ascending: false }).order("created_at", { ascending: false });
  return (
    <>
      <PageHeader title="Mural de recados" description="Recados só aparecem no site depois de aprovados." />
      <MessagesList rows={data ?? []} />
    </>
  );
}
