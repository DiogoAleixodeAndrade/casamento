import type { Couple, Manual, SiteConfig } from "@/lib/types";
import { Monogram } from "./Monogram";
import { Divider, Sprig } from "./Ornament";

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="break-inside-avoid border-t border-cafe/15 py-8">
      <h3 className="eyebrow mb-4 text-cafe">{title}</h3>
      <div className="font-serif text-lg leading-relaxed text-ink/80">{children}</div>
    </div>
  );
}

function textColorFor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l > 0.6 ? "#2E241E" : "#FBF8F2";
}

export function ManualView({ couple, manual, config }: { couple: Couple; manual: Manual | null; config: SiteConfig }) {
  const m = manual;
  const tie = couple.tie_hex || couple.dress_hex;
  return (
    <article className="mx-auto max-w-4xl">
      <header className="text-center">
        <Monogram text={config.couple.monogram} size={84} className="mx-auto" />
        <p className="eyebrow mt-8">Manual dos padrinhos</p>
        <h1 className="mt-4 font-script text-6xl leading-tight text-cafe sm:text-7xl">
          {couple.godmother_name} <span className="font-display text-4xl italic text-gold">&amp;</span> {couple.godfather_name}
        </h1>
        <p className="mt-3 font-display text-xl text-cafe/80">
          {config.couple.bride} &amp; {config.couple.groom} · {config.wedding.dateLabel}
        </p>
        <Divider className="mt-8" />
      </header>

      {couple.photo_url && (
        <div className="mx-auto mt-12 max-w-md overflow-hidden rounded-t-full border border-cafe/10 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={couple.photo_url} alt={`${couple.godmother_name} e ${couple.godfather_name}`} className="aspect-[4/5] w-full rounded-t-full object-cover" />
        </div>
      )}

      {m?.personal_message && (
        <div className="relative mx-auto mt-14 max-w-2xl text-center">
          <Sprig className="mx-auto mb-4 w-32 text-olive/60" />
          <p className="whitespace-pre-line font-serif text-2xl italic leading-relaxed text-ink/80">{m.personal_message}</p>
          <p className="mt-6 font-script text-4xl text-gold">{config.couple.bride} &amp; {config.couple.groom}</p>
        </div>
      )}

      <section className="mt-16 grid gap-px bg-cafe/15 md:grid-cols-2 print:grid-cols-2">
        <div className="bg-ivory p-8 sm:p-10">
          <p className="eyebrow">Para a madrinha</p>
          <div className="mt-6 flex items-center gap-5">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full ring-1 ring-cafe/10 ring-offset-4 ring-offset-ivory" style={{ background: couple.dress_hex, color: textColorFor(couple.dress_hex) }}>
              <span className="font-sans text-[0.6rem] tracking-widest">{couple.dress_hex.toUpperCase()}</span>
            </div>
            <div>
              <p className="font-display text-3xl text-cafe">{couple.dress_color_name}</p>
              <p className="font-sans text-xs uppercase tracking-[0.2em] text-cafe/60">HEX {couple.dress_hex.toUpperCase()}</p>
            </div>
          </div>
          <div className="mt-6 h-3 w-full" style={{ background: `linear-gradient(90deg, ${couple.dress_hex}cc, ${couple.dress_hex}, ${couple.dress_hex}aa)` }} aria-hidden />
          {m?.dress_length && <p className="mt-6 font-serif text-lg"><strong className="font-medium text-cafe">Comprimento:</strong> {m.dress_length}</p>}
          {m?.dress_guidelines && <p className="mt-3 whitespace-pre-line font-serif text-lg leading-relaxed text-ink/80">{m.dress_guidelines}</p>}
        </div>
        <div className="bg-ivory p-8 sm:p-10">
          <p className="eyebrow">Para o padrinho</p>
          <div className="mt-6 flex items-center gap-5">
            <div className="flex h-24 w-12 shrink-0 items-start justify-center" aria-hidden>
              <svg viewBox="0 0 40 100" className="h-24 w-10"><path d="M14 2h12l-2 10 8 70-12 16-12-16 8-70z" fill={tie} stroke="#00000022" /></svg>
            </div>
            <div>
              <p className="font-display text-3xl text-cafe">Gravata {couple.dress_color_name.toLowerCase()}</p>
              <p className="font-sans text-xs uppercase tracking-[0.2em] text-cafe/60">HEX {tie.toUpperCase()}</p>
            </div>
          </div>
          {m?.suit_color && <p className="mt-6 font-serif text-lg"><strong className="font-medium text-cafe">Terno:</strong> {m.suit_color}</p>}
          {m?.suit_guidelines && <p className="mt-3 whitespace-pre-line font-serif text-lg leading-relaxed text-ink/80">{m.suit_guidelines}</p>}
          {m?.shirt && <p className="mt-3 font-serif text-lg"><strong className="font-medium text-cafe">Camisa:</strong> {m.shirt}</p>}
          {m?.shoes && <p className="mt-3 font-serif text-lg"><strong className="font-medium text-cafe">Sapatos:</strong> {m.shoes}</p>}
          {m?.accessories && <p className="mt-3 font-serif text-lg"><strong className="font-medium text-cafe">Acessórios:</strong> {m.accessories}</p>}
        </div>
      </section>

      {(m?.dress_reference_images?.length ?? 0) > 0 && (
        <section className="mt-14 break-inside-avoid">
          <h2 className="mb-6 text-center text-3xl text-cafe">Referências de vestido</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {m!.dress_reference_images.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="Referência de vestido" className="aspect-[3/4] w-full object-cover" />
            ))}
          </div>
        </section>
      )}

      <section className="mt-14">
        {m?.arrival_time && (
          <Block title="Horário de chegada">
            <p className="font-display text-5xl font-light text-cafe">{m.arrival_time}</p>
          </Block>
        )}
        {(m?.schedule?.length ?? 0) > 0 && (
          <Block title="Cronograma">
            <ol className="space-y-3">
              {m!.schedule.map((s, i) => (
                <li key={i} className="flex items-baseline gap-6">
                  <span className="w-16 shrink-0 font-display text-2xl text-gold">{s.time}</span>
                  <span className="h-px flex-1 translate-y-[-4px] border-b border-dotted border-cafe/25" />
                  <span className="text-right">{s.title}</span>
                </li>
              ))}
            </ol>
          </Block>
        )}
        {m?.rehearsal && <Block title="Ensaio"><p className="whitespace-pre-line">{m.rehearsal}</p></Block>}
        {m?.recommendations && <Block title="Recomendações"><p className="whitespace-pre-line">{m.recommendations}</p></Block>}
      </section>
    </article>
  );
}
