import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { MediaAdmin } from "@/components/admin/managers/Media";

export default async function Page() {
  const { data } = await (await createClient()).from("media").select("*").order("created_at", { ascending: false }).limit(1000);
  return (
    <>
      <PageHeader title="Biblioteca de mídia" description="Fotografias, logotipos e arquivos usados no site. Substituir mantém a mesma URL." />
      <MediaAdmin items={data ?? []} />
    </>
  );
}
