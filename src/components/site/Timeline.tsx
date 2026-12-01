import type { Section, TimelineItem } from "@/lib/types";
import { SectionHeading } from "./SectionHeading";
import { Reveal } from "./Reveal";

export function Timeline({ section, items }: { section: Section; items: TimelineItem[] }) {
  return (
    <section id="historia" className="scroll-mt-20 py-24 sm:py-36">
      <div className="container-x">
        <SectionHeading eyebrow={section.subtitle} title={section.title} intro={section.body} />
        <ol className="relative mx-auto max-w-5xl">
          <span className="absolute left-4 top-0 h-full w-px bg-gold/30 md:left-1/2" aria-hidden />
          {items.map((it, i) => {
            const right = i % 2 === 1;
            return (
              <li key={it.id} className="relative mb-20 last:mb-0 md:grid md:grid-cols-2 md:gap-16">
                <span className="absolute left-4 top-3 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border border-gold bg-ivory md:left-1/2" aria-hidden />
                <Reveal className={`pl-12 md:pl-0 ${right ? "md:order-2" : "md:text-right"}`}>
                  <p className="eyebrow">{it.date_label}</p>
                  <h3 className="mt-3 text-4xl text-cafe">{it.title}</h3>
                  <p className="mt-4 whitespace-pre-line font-serif text-lg leading-relaxed text-ink/75">{it.body}</p>
                </Reveal>
                {it.photo_url && (
                  <Reveal delay={0.15} className={`mt-6 pl-12 md:mt-0 md:pl-0 ${right ? "md:order-1" : ""}`}>
                    <div className="overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={it.photo_url} alt={it.title} loading="lazy" decoding="async"
                        className="aspect-[4/5] w-full object-cover transition-transform duration-[1.6s] hover:scale-105 md:aspect-[4/3]" />
                    </div>
                  </Reveal>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
