import Link from "next/link";
import { getSite, sectionOf } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Couple, EventRow, Faq, Gift, Message, Palette, Photo, TimelineItem } from "@/lib/types";
import { Hero } from "@/components/site/Hero";
import { Timeline } from "@/components/site/Timeline";
import { Venue } from "@/components/site/Venue";
import { Couples } from "@/components/site/Couples";
import { DressCodeBlock } from "@/components/site/DressCodeBlock";
import { GiftTeaserCard } from "@/components/site/GiftCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal } from "@/components/site/Reveal";
import { Gallery } from "@/components/site/Gallery";
import { MessagesWall } from "@/components/site/MessagesWall";
import { FaqList } from "@/components/site/Faq";
import { fmtDate } from "@/lib/format";

export default async function Home() {
  const { config, sections } = await getSite();
  const supabase = await createClient();
  const [timeline, events, couples, palettes, gifts, photos, messages, faqs] = await Promise.all([
    supabase.from("timeline_items").select("*").eq("visible", true).order("sort_order"),
    supabase.from("events").select("*").eq("visible", true).order("sort_order"),
    supabase.from("godparent_couples").select("id,slug,godfather_name,godmother_name,photo_url,short_message,palette_id,dress_color_name,dress_hex,tie_hex,visibility,published,sort_order").eq("published", true).eq("visibility", "public").order("sort_order"),
    supabase.from("palettes").select("*").eq("visible", true).order("sort_order"),
    supabase.from("gifts").select("*").eq("visible", true).order("featured", { ascending: false }).order("sort_order").limit(4),
    supabase.from("photos").select("*").eq("visible", true).order("sort_order").limit(9),
    supabase.from("messages").select("id,author,body,status,created_at").eq("status", "approved").order("created_at", { ascending: false }).limit(12),
    supabase.from("faqs").select("*").eq("visible", true).order("sort_order"),
  ]);

  const visible = sections.filter((s) => s.visible);
  const has = (k: string) => visible.some((s) => s.key === k);

  const blocks: Record<string, React.ReactNode> = {
    historia: (timeline.data?.length ?? 0) > 0 && (
      <Timeline section={sectionOf(sections, "historia")!} items={timeline.data as TimelineItem[]} />
    ),
    cerimonia: <Venue section={sectionOf(sections, "cerimonia")!} events={(events.data ?? []) as EventRow[]} config={config} />,
    padrinhos: (couples.data?.length ?? 0) > 0 && (
      <Couples section={sectionOf(sections, "padrinhos")!} couples={couples.data as Couple[]} palettes={(palettes.data ?? []) as Palette[]} />
    ),
    dresscode: (
      <section id="dresscode" className="paper-cream scroll-mt-20 py-24 sm:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={sectionOf(sections, "dresscode")!.subtitle} title={sectionOf(sections, "dresscode")!.title} intro={sectionOf(sections, "dresscode")!.body} />
          <DressCodeBlock config={config} />
          <div className="mt-14 text-center"><Link href="/dress-code" className="btn-line">Ver referências</Link></div>
        </div>
      </section>
    ),
    presentes: (
      <section id="presentes" className="scroll-mt-20 py-24 sm:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={sectionOf(sections, "presentes")!.subtitle} title={sectionOf(sections, "presentes")!.title} intro={sectionOf(sections, "presentes")!.body || config.gifts.intro} />
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {((gifts.data ?? []) as Gift[]).map((g, i) => (
              <Reveal key={g.id} delay={i * 0.08}><Link href="/presentes"><GiftTeaserCard gift={g} /></Link></Reveal>
            ))}
          </div>
          <div className="mt-14 text-center"><Link href="/presentes" className="btn-solid">{config.hero.ctaGifts}</Link></div>
        </div>
      </section>
    ),
    rsvp: (
      <section id="rsvp" className="relative scroll-mt-20 overflow-hidden bg-cafe py-28 text-center sm:py-40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={config.hero.photoUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" loading="lazy" />
        <div className="container-x relative">
          <SectionHeading light eyebrow={sectionOf(sections, "rsvp")!.subtitle} title={sectionOf(sections, "rsvp")!.title} intro={sectionOf(sections, "rsvp")!.body || config.rsvp.intro} />
          {config.rsvp.deadline && (
            <p className="-mt-6 mb-10 font-serif text-lg italic text-champagne">Responda até {fmtDate(config.rsvp.deadline)}</p>
          )}
          <Link href="/rsvp" className="btn border-ivory bg-ivory text-cafe hover:bg-transparent hover:text-ivory">{config.hero.ctaRsvp}</Link>
        </div>
      </section>
    ),
    galeria: (photos.data?.length ?? 0) > 0 && (
      <section id="galeria" className="scroll-mt-20 py-24 sm:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={sectionOf(sections, "galeria")!.subtitle} title={sectionOf(sections, "galeria")!.title} intro={sectionOf(sections, "galeria")!.body} />
          <Gallery photos={photos.data as Photo[]} />
          <div className="mt-14 text-center"><Link href="/galeria" className="btn-line">Ver galeria completa</Link></div>
        </div>
      </section>
    ),
    recados: (
      <section id="recados" className="paper-cream scroll-mt-20 py-24 sm:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={sectionOf(sections, "recados")!.subtitle} title={sectionOf(sections, "recados")!.title} intro={sectionOf(sections, "recados")!.body} />
          <MessagesWall messages={(messages.data ?? []) as Message[]} />
        </div>
      </section>
    ),
    faq: (faqs.data?.length ?? 0) > 0 && (
      <section id="faq" className="scroll-mt-20 py-24 sm:py-36">
        <div className="container-x">
          <SectionHeading eyebrow={sectionOf(sections, "faq")!.subtitle} title={sectionOf(sections, "faq")!.title} intro={sectionOf(sections, "faq")!.body} />
          <FaqList items={faqs.data as Faq[]} />
        </div>
      </section>
    ),
  };

  return (
    <>
      <Hero config={config} showRsvp={has("rsvp")} showGifts={has("presentes")} />
      {visible.map((s) => <div key={s.key}>{blocks[s.key] ?? null}</div>)}
    </>
  );
}
