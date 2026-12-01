import Link from "next/link";
import type { SiteConfig } from "@/lib/types";
import { Sprig } from "./Ornament";
import { Monogram } from "./Monogram";

export function Footer({ config }: { config: SiteConfig }) {
  const { couple, wedding, contact, footer } = config;
  const year = new Date(wedding.date).getFullYear();
  return (
    <footer className="paper-cream no-print relative overflow-hidden border-t border-cafe/10 pb-10 pt-20 text-center">
      <Sprig className="absolute -left-6 bottom-6 hidden w-48 text-olive/60 md:block lg:w-64" />
      <Sprig className="absolute -right-6 bottom-6 hidden w-48 text-olive/60 md:block lg:w-64" flip />
      <div className="container-x relative">
        <Monogram text={couple.monogram} size={92} className="mx-auto" />
        {footer.phrase && <p className="mt-6 font-script text-3xl text-gold">{footer.phrase}</p>}
        <p className="mt-4 font-display text-2xl text-cafe">
          {couple.bride} &amp; {couple.groom} <span className="mx-2 text-gold">·</span> {Number.isNaN(year) ? "" : year}
        </p>
        {contact.phrase && <p className="mt-6 font-serif text-lg text-ink/70">{contact.phrase}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-sans text-[0.7rem] uppercase tracking-[0.2em] text-cafe/80">
          {contact.whatsapp && (
            <a className="link-u" href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          )}
          {contact.email && <a className="link-u" href={`mailto:${contact.email}`}>E-mail</a>}
          {contact.instagram && (
            <a className="link-u" href={`https://instagram.com/${contact.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer">Instagram</a>
          )}
          <Link className="link-u" href="/privacidade">Privacidade</Link>
        </div>
      </div>
    </footer>
  );
}
