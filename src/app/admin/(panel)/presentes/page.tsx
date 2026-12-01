import { createClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/admin/ui";
import { CategoryManager } from "@/components/admin/managers/Simple";
import { GiftsManager } from "@/components/admin/managers/Gifts";

export default async function Page() {
  const sb = await createClient();
  const [{ data: gifts }, { data: cats }] = await Promise.all([
    sb.from("gifts").select("*").order("sort_order"),
    sb.from("gift_categories").select("*").order("sort_order"),
  ]);
  return (
    <>
      <PageHeader title="Presentes" description="Preços, fotos, estoque, destaque, visibilidade e links InfinitePay. Arraste para ordenar a vitrine." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Presentes" className="lg:col-span-2"><GiftsManager rows={gifts ?? []} categories={cats ?? []} /></Panel>
        <Panel title="Categorias"><CategoryManager rows={cats ?? []} /></Panel>
      </div>
    </>
  );
}
