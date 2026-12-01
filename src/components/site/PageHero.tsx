import { Reveal } from "./Reveal";
import { Divider } from "./Ornament";

/** Cabeçalho editorial das páginas internas. */
export function PageHero({ eyebrow, title, intro, image }: { eyebrow?: string; title: string; intro?: string; image?: string }) {
  if (image) {
    return (
      <section className="relative flex min-h-[62vh] items-end overflow-hidden bg-ink pb-16 pt-40 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-ink/40" />
        <div className="container-x relative">
          <Reveal>
            {eyebrow && <p className="eyebrow mb-5 text-champagne">{eyebrow}</p>}
            <h1 className="text-5xl text-ivory sm:text-7xl">{title}</h1>
            {intro && <p className="mx-auto mt-6 max-w-2xl font-serif text-xl text-ivory/85">{intro}</p>}
          </Reveal>
        </div>
      </section>
    );
  }
  return (
    <section className="pb-12 pt-36 text-center sm:pt-44">
      <div className="container-x">
        <Reveal>
          {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
          <h1 className="text-5xl text-cafe sm:text-7xl">{title}</h1>
          <Divider className="mt-8" />
          {intro && <p className="mx-auto mt-8 max-w-2xl font-serif text-xl leading-relaxed text-ink/70">{intro}</p>}
        </Reveal>
      </div>
    </section>
  );
}
