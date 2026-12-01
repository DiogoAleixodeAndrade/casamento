"use client";
import { useEffect, useState } from "react";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    dias: Math.floor(ms / 86400000),
    horas: Math.floor((ms / 3600000) % 24),
    minutos: Math.floor((ms / 60000) % 60),
    segundos: Math.floor((ms / 1000) % 60),
  };
}

export function Countdown({ date, light = true }: { date: string; light?: boolean }) {
  const target = new Date(date).getTime();
  const [t, setT] = useState<ReturnType<typeof diff> | null>(null);
  useEffect(() => {
    setT(diff(target));
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);
  if (Number.isNaN(target)) return null;
  const entries = Object.entries(t ?? { dias: 0, horas: 0, minutos: 0, segundos: 0 });
  return (
    <div className={`flex items-start justify-center ${light ? "text-ivory" : "text-cafe"}`} role="timer" aria-live="off">
      {entries.map(([label, value], i) => (
        <div key={label} className="flex items-start">
          {i > 0 && <span className={`mx-3 mt-2 h-8 w-px sm:mx-6 sm:h-10 ${light ? "bg-ivory/30" : "bg-cafe/20"}`} />}
          <div className="min-w-[3.2rem] text-center sm:min-w-[4.5rem]">
            <div className="font-display text-4xl font-light tabular-nums sm:text-5xl">{t ? String(value).padStart(2, "0") : "··"}</div>
            <div className={`mt-1 font-sans text-[0.6rem] uppercase tracking-[0.28em] ${light ? "text-ivory/70" : "text-cafe/60"}`}>{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
