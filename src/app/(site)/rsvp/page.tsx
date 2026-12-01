import { getSite, sectionOf } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/site/PageHero";
import { RsvpFinder } from "@/components/rsvp/RsvpFinder";

export const metadata = { title: "Confirmar presença" };

export default async function RsvpPage() {
  const { config, sections } = await getSite();
  const s = sectionOf(sections, "rsvp");
  return (
    <>
      <PageHero eyebrow={s?.subtitle || "RSVP"} title={s?.title || "Confirme sua presença"} intro={s?.body || config.rsvp.intro} />
      <div className="container-x pb-32">
        {config.rsvp.deadline && <p className="mb-12 text-center font-serif text-lg italic text-gold">Responda até {fmtDate(config.rsvp.deadline)}</p>}
        <RsvpFinder />
      </div>
    </>
  );
}
