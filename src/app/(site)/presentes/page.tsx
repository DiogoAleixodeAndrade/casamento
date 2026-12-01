import { getSite, sectionOf } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Gift, GiftCategory } from "@/lib/types";
import { PageHero } from "@/components/site/PageHero";
import { Store } from "@/components/store/Store";

export const metadata = { title: "Lista de presentes" };

export default async function PresentesPage() {
  const { config, sections } = await getSite();
  const s = sectionOf(sections, "presentes");
  const supabase = await createClient();
  const [{ data: gifts }, { data: categories }] = await Promise.all([
    supabase.from("gifts").select("*").eq("visible", true).order("sort_order"),
    supabase.from("gift_categories").select("*").order("sort_order"),
  ]);
  return (
    <>
      <PageHero eyebrow={s?.subtitle || "Com carinho"} title={s?.title || "Lista de presentes"} intro={s?.body || config.gifts.intro} />
      <div className="container-x pb-32">
        <Store gifts={(gifts ?? []) as Gift[]} categories={(categories ?? []) as GiftCategory[]} />
      </div>
    </>
  );
}
