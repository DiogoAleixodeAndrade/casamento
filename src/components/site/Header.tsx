"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { SECTION_HREF } from "./nav";

type Item = { key: string; label: string };

export function Header({ items, monogram }: { items: Item[]; monogram: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const overHero = path === "/";
  const transparent = overHero && !scrolled && !open;
  const tone = transparent ? "text-ivory" : "text-cafe";

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
        transparent ? "bg-transparent py-6" : "border-b border-cafe/10 bg-ivory/90 py-3 backdrop-blur-md"
      }`}
    >
      <div className="container-x flex items-center justify-between gap-10 xl:max-w-7xl">
        <Link href="/" className={`font-script text-3xl leading-none transition-colors ${tone}`} aria-label="Início">
          {monogram}
        </Link>
        <nav className="hidden xl:block" aria-label="Principal">
          <ul className="flex items-center gap-5 2xl:gap-7">
            {items.map((it) => (
              <li key={it.key}>
                <Link
                  href={SECTION_HREF[it.key] ?? "/"}
                  className={`group relative whitespace-nowrap font-sans text-[0.64rem] uppercase tracking-[0.2em] transition-colors ${tone}`}
                >
                  {it.label}
                  <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold transition-all duration-500 group-hover:w-full" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button className={`xl:hidden ${tone}`} onClick={() => setOpen((v) => !v)} aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open}>
          {open ? <X strokeWidth={1} size={28} /> : <Menu strokeWidth={1} size={28} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="paper fixed inset-0 top-[57px] z-40 flex flex-col items-center justify-center gap-6 xl:hidden"
            aria-label="Menu móvel"
          >
            {items.map((it, i) => (
              <motion.div key={it.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
                <Link href={SECTION_HREF[it.key] ?? "/"} onClick={() => setOpen(false)} className="font-display text-3xl text-cafe">
                  {it.label}
                </Link>
              </motion.div>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
