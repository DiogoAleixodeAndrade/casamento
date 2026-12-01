import { MapPin, Navigation, Car } from "lucide-react";
import type { EventRow, Section, SiteConfig } from "@/lib/types";
import { fmtDate, fmtTime, mapsLinks } from "@/lib/format";
import { SectionHeading } from "./SectionHeading";
import { Reveal } from "./Reveal";

export function Venue({ section, events, config }: { section: Section; events: EventRow[]; config: SiteConfig }) {
  const { venue, wedding } = config;
  const links = mapsLinks(venue.mapsQuery || venue.address || venue.name);
  return (
    <section id="cerimonia" className="paper-cream scroll-mt-20 py-24 sm:py-36">
      <div className="container-x">
        <SectionHeading eyebrow={section.subtitle} title={section.title} intro={section.body} />

        <Reveal className="mb-20 text-center">
          <p className="font-script text-5xl text-gold sm:text-6xl">{venue.name}</p>
          <p className="mt-4 font-display text-2xl text-cafe">{wedding.dateLabel}</p>
        </Reveal>

        <div className="grid gap-px bg-cafe/15 md:grid-cols-2">
          {events.map((ev, i) => (
            <Reveal key={ev.id} delay={i * 0.1} className="bg-cream p-8 text-center sm:p-12">
              <p className="eyebrow">{ev.title}</p>
              <p className="mt-4 font-display text-6xl font-light text-cafe">{fmtTime(ev.starts_at)}</p>
              <p className="mt-2 font-serif text-lg text-ink/70">{fmtDate(ev.starts_at, { weekday: "long", day: "2-digit", month: "long" })}</p>
              {ev.venue_name !== venue.name && <p className="mt-4 font-display text-2xl text-cafe">{ev.venue_name}</p>}
              {ev.description && <p className="mx-auto mt-4 max-w-sm font-serif text-lg italic text-ink/70">{ev.description}</p>}
              {ev.address && ev.address !== venue.address && (
                <a href={mapsLinks(ev.maps_query || ev.address).google} target="_blank" rel="noopener noreferrer" className="link-u mt-4 inline-block font-sans text-xs uppercase tracking-[0.18em] text-cafe">
                  Ver no mapa
                </a>
              )}
            </Reveal>
          ))}
        </div>

        {venue.photos.length > 0 && (
          <div className="mt-16 grid grid-cols-2 gap-3 md:grid-cols-3">
            {venue.photos.slice(0, 3).map((p, i) => (
              <Reveal key={p} delay={i * 0.1} className={`overflow-hidden ${i === 0 ? "col-span-2 md:col-span-1" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt={`${venue.name} — foto ${i + 1}`} loading="lazy" className="aspect-[4/3] h-full w-full object-cover transition-transform duration-[1.6s] hover:scale-105" />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-16 grid gap-12 md:grid-cols-5">
          <Reveal className="md:col-span-2">
            <h3 className="flex items-center gap-3 text-3xl text-cafe"><MapPin strokeWidth={1} className="text-gold" /> Endereço</h3>
            <p className="mt-4 font-serif text-lg leading-relaxed text-ink/75">{venue.address}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={links.google} target="_blank" rel="noopener noreferrer" className="btn-line"><Navigation size={14} /> Google Maps</a>
              <a href={links.waze} target="_blank" rel="noopener noreferrer" className="btn-line"><Navigation size={14} /> Waze</a>
            </div>
            {venue.parking && (
              <>
                <h3 className="mt-12 flex items-center gap-3 text-3xl text-cafe"><Car strokeWidth={1} className="text-gold" /> Estacionamento</h3>
                <p className="mt-4 font-serif text-lg leading-relaxed text-ink/75">{venue.parking}</p>
              </>
            )}
            {venue.notes.length > 0 && (
              <>
                <h3 className="mt-12 text-3xl text-cafe">Bom saber</h3>
                <ul className="mt-4 space-y-3">
                  {venue.notes.map((n) => (
                    <li key={n} className="flex gap-3 font-serif text-lg text-ink/75">
                      <span className="mt-3 h-1 w-1 shrink-0 rotate-45 bg-gold" />
                      {n}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-3">
            <iframe
              title={`Mapa — ${venue.name}`}
              src={links.embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[380px] w-full border border-cafe/15 grayscale-[35%] sepia-[15%] md:h-full md:min-h-[440px]"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
