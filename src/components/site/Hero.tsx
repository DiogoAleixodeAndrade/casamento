"use client";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import type { SiteConfig } from "@/lib/types";
import { Countdown } from "./Countdown";
import { Monogram } from "./Monogram";

export function Hero({ config, showRsvp, showGifts }: { config: SiteConfig; showRsvp: boolean; showGifts: boolean }) {
  const { couple, hero, wedding } = config;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, reduce ? 1.06 : 1.16]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const ease = [0.22, 1, 0.36, 1] as const;
  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink" aria-label="Abertura">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <picture>
          {hero.photoMobileUrl && <source media="(max-width: 767px)" srcSet={hero.photoMobileUrl} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hero.photoUrl} alt={`${couple.bride} e ${couple.groom}`} className="h-full w-full object-cover" fetchPriority="high" />
        </picture>
      </motion.div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,22,17,0.25),rgba(30,22,17,0.72))]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink/60 to-transparent" />

      <motion.div style={{ opacity: fade }} className="relative flex h-full flex-col items-center justify-center px-5 pt-10 text-center text-ivory">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease }}>
          {couple.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={couple.logoUrl} alt="Logotipo" className="mx-auto h-24 w-auto sm:h-28" />
          ) : (
            <Monogram text={couple.monogram} size={104} light />
          )}
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1.4 }} className="eyebrow mt-8 text-champagne">
          {hero.kicker}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 1.6, ease }}
          className="mt-4 font-script text-[4.2rem] leading-[0.95] sm:text-[7.5rem]"
        >
          {couple.bride}
          <span className="mx-3 font-display text-[0.45em] italic text-champagne sm:mx-5">&amp;</span>
          {couple.groom}
        </motion.h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 1.4 }} className="mt-6 flex items-center gap-4">
          <span className="h-px w-10 bg-champagne/60" />
          <p className="font-display text-xl tracking-wide sm:text-2xl">{wedding.dateLabel}</p>
          <span className="h-px w-10 bg-champagne/60" />
        </motion.div>
        {hero.phrase && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 1.4 }} className="mx-auto mt-5 max-w-xl font-serif text-lg italic text-ivory/85 sm:text-xl">
            {hero.phrase}
          </motion.p>
        )}
        {hero.showCountdown && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 1.2 }} className="mt-10">
            <Countdown date={wedding.date} />
          </motion.div>
        )}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.7, duration: 1.2 }} className="mt-10 flex flex-col gap-3 sm:flex-row">
          {showRsvp && <Link href="/rsvp" className="btn border-ivory bg-ivory text-cafe hover:bg-transparent hover:text-ivory">{hero.ctaRsvp}</Link>}
          {showGifts && <Link href="/presentes" className="btn-light">{hero.ctaGifts}</Link>}
        </motion.div>
      </motion.div>
      <motion.a
        href="#historia"
        aria-label="Rolar para baixo"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4 }}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ivory/70 sm:flex"
      >
        <span className="font-sans text-[0.58rem] uppercase tracking-[0.3em]">Role</span>
        <span className="h-10 w-px animate-pulse bg-ivory/50" />
      </motion.a>
    </section>
  );
}
