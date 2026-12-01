import { createClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/admin/ui";
import { AlbumManager } from "@/components/admin/managers/Simple";
import { PhotosManager } from "@/components/admin/managers/Photos";

export default async function Page() {
  const sb = await createClient();
  const [{ data: albums }, { data: photos }] = await Promise.all([
    sb.from("albums").select("*").order("sort_order"),
    sb.from("photos").select("*").order("sort_order"),
  ]);
  return (
    <>
      <PageHeader title="Galeria" description="Álbuns, upload múltiplo, legendas e ordem das fotos." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Álbuns"><AlbumManager rows={albums ?? []} /></Panel>
        <Panel title="Fotografias" className="lg:col-span-2"><PhotosManager photos={photos ?? []} albums={albums ?? []} /></Panel>
      </div>
    </>
  );
}
