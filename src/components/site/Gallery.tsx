"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Album, Photo } from "@/lib/types";

export function Gallery({ photos, albums = [] }: { photos: Photo[]; albums?: Album[] }) {
  const [album, setAlbum] = useState<string>("all");
  const [index, setIndex] = useState<number | null>(null);
  const list = album === "all" ? photos : photos.filter((p) => p.album_id === album);

  const go = useCallback((d: number) => setIndex((i) => (i == null ? i : (i + d + list.length) % list.length)), [list.length]);
  useEffect(() => {
    if (index == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, go]);

  const current = index != null ? list[index] : null;
  return (
    <>
      {albums.length > 1 && (
        <div className="mb-12 flex flex-wrap justify-center gap-x-8 gap-y-3" role="tablist">
          {[{ id: "all", title: "Todas" }, ...albums].map((a) => (
            <button key={a.id} role="tab" aria-selected={album === a.id} onClick={() => setAlbum(a.id)}
              className={`border-b pb-1 font-sans text-[0.68rem] uppercase tracking-[0.24em] transition ${album === a.id ? "border-gold text-cafe" : "border-transparent text-cafe/50 hover:text-cafe"}`}>
              {a.title}
            </button>
          ))}
        </div>
      )}
      <div className="columns-2 gap-3 sm:gap-4 md:columns-3">
        {list.map((p, i) => (
          <button key={p.id} onClick={() => setIndex(i)} className="group relative mb-3 block w-full overflow-hidden sm:mb-4" aria-label={`Ampliar ${p.caption || "foto"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt={p.caption} loading="lazy" decoding="async" className="w-full transition-transform duration-[1.4s] group-hover:scale-105" />
            {p.caption && (
              <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/70 to-transparent p-4 text-left font-serif italic text-ivory transition-transform duration-500 group-hover:translate-y-0">
                {p.caption}
              </span>
            )}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {current && (
          <motion.div
            role="dialog" aria-modal="true" aria-label="Visualização da foto"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIndex(null)}
          >
            <button className="absolute right-5 top-5 text-ivory/80 hover:text-ivory" aria-label="Fechar"><X strokeWidth={1} size={32} /></button>
            <button className="absolute left-2 top-1/2 -translate-y-1/2 p-3 text-ivory/70 hover:text-ivory sm:left-6" aria-label="Anterior"
              onClick={(e) => { e.stopPropagation(); go(-1); }}><ChevronLeft strokeWidth={1} size={40} /></button>
            <button className="absolute right-2 top-1/2 -translate-y-1/2 p-3 text-ivory/70 hover:text-ivory sm:right-6" aria-label="Próxima"
              onClick={(e) => { e.stopPropagation(); go(1); }}><ChevronRight strokeWidth={1} size={40} /></button>
            <motion.figure key={current.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
              className="max-h-full max-w-5xl text-center" onClick={(e) => e.stopPropagation()}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.url} alt={current.caption} className="max-h-[80vh] w-auto object-contain" />
              <figcaption className="mt-4 font-serif text-lg italic text-ivory/80">
                {current.caption} <span className="ml-3 font-sans text-xs not-italic tracking-widest text-ivory/40">{(index ?? 0) + 1} / {list.length}</span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
