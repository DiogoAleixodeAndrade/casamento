import { getSite, sectionOf } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Album, Photo } from "@/lib/types";
import { PageHero } from "@/components/site/PageHero";
import { Gallery } from "@/components/site/Gallery";

export const metadata = { title: "Galeria" };

export default async function GaleriaPage() {
  const { sections } = await getSite();
  const s = sectionOf(sections, "galeria");
  const supabase = await createClient();
  const [{ data: photos }, { data: albums }] = await Promise.all([
    supabase.from("photos").select("*").eq("visible", true).order("sort_order"),
    supabase.from("albums").select("*").eq("visible", true).order("sort_order"),
  ]);
  return (
    <>
      <PageHero eyebrow={s?.subtitle} title={s?.title || "Galeria"} intro={s?.body} />
      <div className="container-x pb-28">
        <Gallery photos={(photos ?? []) as Photo[]} albums={(albums ?? []) as Album[]} />
      </div>
    </>
  );
}
