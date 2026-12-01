"use client";
import { useEffect, useRef, useState } from "react";

/** Música opcional: só toca quando o visitante ativa. */
export function MusicToggle({ url, title }: { url: string; title: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const onEnd = () => setPlaying(false);
    a.addEventListener("pause", onEnd);
    return () => a.removeEventListener("pause", onEnd);
  }, []);
  if (!url) return null;
  const toggle = async () => {
    const a = ref.current!;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.volume = 0.45;
      try {
        await a.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };
  return (
    <div className="no-print fixed bottom-5 right-5 z-40">
      <audio ref={ref} src={url} loop preload="none" />
      <button
        onClick={toggle}
        className="group flex items-center gap-3 border border-cafe/20 bg-ivory/90 py-2.5 pl-3 pr-4 text-cafe backdrop-blur transition hover:border-gold"
        aria-pressed={playing}
        aria-label={playing ? "Pausar música" : `Tocar música${title ? `: ${title}` : ""}`}
      >
        <span className="flex h-4 items-end gap-[3px]" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-[2px] bg-gold"
              style={{
                height: playing ? undefined : 4,
                animation: playing ? `eq 1s ${i * 0.15}s ease-in-out infinite alternate` : "none",
              }}
            />
          ))}
        </span>
        <span className="font-sans text-[0.62rem] uppercase tracking-[0.24em]">{playing ? "Pausar" : "Música"}</span>
      </button>
      <style>{`@keyframes eq{0%{height:3px}100%{height:16px}}`}</style>
    </div>
  );
}
