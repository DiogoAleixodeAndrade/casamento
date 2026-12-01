import Link from "next/link";
import type { Couple, Palette, Section } from "@/lib/types";
import { SectionHeading } from "./SectionHeading";
import { Reveal } from "./Reveal";

export function Couples({ section, couples, palettes }: { section: Section; couples: Couple[]; palettes: Palette[] }) {
  return (
    <section id="padrinhos" className="scroll-mt-20 py-24 sm:py-36">
      <div className="container-x">
        <SectionHeading eyebrow={section.subtitle} title={section.title} intro={section.body} />
        {palettes.length > 0 && (
          <Reveal className="mb-20 flex flex-wrap items-center justify-center gap-x-5 gap-y-4">
            {palettes.map((p) => (
              <div key={p.id} className="flex flex-col items-center gap-2">
                <span className="h-10 w-10 rounded-full ring-1 ring-cafe/10 ring-offset-4 ring-offset-ivory sm:h-12 sm:w-12" style={{ background: p.hex }} />
                <span className="font-sans text-[0.58rem] uppercase tracking-[0.18em] text-cafe/70">{p.name}</span>
              </div>
            ))}
          </Reveal>
        )}
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-16">
          {couples.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 0.1} className="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.5rem)]">
              <Link href={`/padrinhos/${c.slug}`} className="group block text-center">
                <div className="relative mx-auto aspect-[3/4] w-full max-w-[320px] overflow-hidden rounded-t-full border border-cafe/10 p-2">
                  <div className="h-full w-full overflow-hidden rounded-t-full bg-cream">
                    {c.photo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.photo_url} alt={`${c.godmother_name} e ${c.godfather_name}`} loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-[1.6s] group-hover:scale-105" />
                    )}
                  </div>
                  <span className="absolute bottom-6 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full ring-2 ring-ivory" style={{ background: c.dress_hex }} title={c.dress_color_name} />
                </div>
                <h3 className="mt-6 font-script text-4xl text-cafe">
                  {c.godmother_name} <span className="font-display text-2xl italic text-gold">&amp;</span> {c.godfather_name}
                </h3>
                {c.short_message && <p className="mx-auto mt-3 max-w-xs font-serif text-lg italic text-ink/65">{c.short_message}</p>}
                <span className="mt-5 inline-block border-b border-gold/50 pb-1 font-sans text-[0.65rem] uppercase tracking-[0.24em] text-cafe transition group-hover:border-gold">
                  Ver manual
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
