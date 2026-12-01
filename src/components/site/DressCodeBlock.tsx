import type { SiteConfig } from "@/lib/types";
import { Reveal } from "./Reveal";
import { Swatches } from "./Swatches";

export function DressCodeBlock({ config, full = false }: { config: SiteConfig; full?: boolean }) {
  const d = config.dressCode;
  return (
    <div className="mx-auto max-w-5xl">
      <Reveal className="text-center">
        <p className="font-script text-5xl text-gold sm:text-6xl">{d.style}</p>
        {d.intro && <p className="mx-auto mt-6 max-w-2xl font-serif text-xl leading-relaxed text-ink/70">{d.intro}</p>}
      </Reveal>
      <div className="mt-16 grid gap-px bg-cafe/15 md:grid-cols-2">
        <Reveal className="bg-ivory p-8 sm:p-12">
          <p className="eyebrow">Para elas</p>
          <p className="mt-4 font-serif text-xl leading-relaxed text-ink/80">{d.women}</p>
          {d.suggestedColors.length > 0 && (
            <>
              <p className="label mt-8">Cores bem-vindas</p>
              <Swatches colors={d.suggestedColors} />
            </>
          )}
        </Reveal>
        <Reveal delay={0.1} className="bg-ivory p-8 sm:p-12">
          <p className="eyebrow">Para eles</p>
          <p className="mt-4 font-serif text-xl leading-relaxed text-ink/80">{d.men}</p>
          {d.menColors.length > 0 && (
            <>
              <p className="label mt-8">Tons sugeridos</p>
              <Swatches colors={d.menColors} />
            </>
          )}
        </Reveal>
      </div>
      {d.avoid && (
        <Reveal className="mt-10 flex flex-col items-center gap-5 border border-cafe/15 p-8 text-center sm:flex-row sm:text-left">
          {d.avoidColors.length > 0 && <Swatches colors={d.avoidColors} size={26} crossed />}
          <p className="font-serif text-lg italic text-ink/75">{d.avoid}</p>
        </Reveal>
      )}
      {full && (d.womenImages.length > 0 || d.menImages.length > 0) && (
        <div className="mt-20 grid gap-12 md:grid-cols-2">
          {[["Referências femininas", d.womenImages], ["Referências masculinas", d.menImages]].map(([title, imgs]) => (
            <Reveal key={title as string}>
              <h3 className="mb-6 text-center text-3xl text-cafe">{title as string}</h3>
              <div className="grid grid-cols-2 gap-3">
                {(imgs as string[]).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt={title as string} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
