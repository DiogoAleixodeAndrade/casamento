import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui";
import { FaqManager } from "@/components/admin/managers/Simple";

export default async function Page() {
  const { data } = await (await createClient()).from("faqs").select("*").order("sort_order");
  return (
    <>
      <PageHeader title="Perguntas frequentes" description="Cadastre, edite e arraste para reorganizar." />
      <FaqManager rows={data ?? []} />
    </>
  );
}
