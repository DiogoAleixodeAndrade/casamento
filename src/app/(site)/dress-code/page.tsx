import { getSite, sectionOf } from "@/lib/data";
import { PageHero } from "@/components/site/PageHero";
import { DressCodeBlock } from "@/components/site/DressCodeBlock";

export const metadata = { title: "Dress code" };

export default async function DressCodePage() {
  const { config, sections } = await getSite();
  const s = sectionOf(sections, "dresscode");
  return (
    <>
      <PageHero eyebrow={s?.subtitle || "Vestimenta"} title={s?.title || "Dress code"} intro={s?.body} />
      <div className="container-x pb-28"><DressCodeBlock config={config} full /></div>
    </>
  );
}
