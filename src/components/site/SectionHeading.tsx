import { Reveal } from "./Reveal";
import { Divider } from "./Ornament";

export function SectionHeading({ eyebrow, title, intro, light = false }: { eyebrow?: string; title: string; intro?: string; light?: boolean }) {
  return (
    <Reveal className="mx-auto mb-14 max-w-2xl text-center sm:mb-20">
      {eyebrow && <p className={`eyebrow mb-5 ${light ? "text-champagne" : ""}`}>{eyebrow}</p>}
      <h2 className={`text-[2.6rem] leading-[1.05] sm:text-6xl ${light ? "text-ivory" : "text-cafe"}`}>{title}</h2>
      <Divider className="mt-7" />
      {intro && <p className={`mt-7 font-serif text-xl leading-relaxed ${light ? "text-ivory/80" : "text-ink/70"}`}>{intro}</p>}
    </Reveal>
  );
}
