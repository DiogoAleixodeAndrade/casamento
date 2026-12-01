/** Ramo botânico em traço fino (desenho próprio). */
export function Sprig({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 160 60" className={className} style={flip ? { transform: "scaleX(-1)" } : undefined} fill="none" aria-hidden>
      <path d="M4 46 C 40 40, 80 30, 156 12" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      {[22, 44, 66, 88, 110, 132].map((x, i) => {
        const y = 46 - (x / 156) * 32;
        return (
          <g key={x} stroke="currentColor" strokeWidth="0.8">
            <path d={`M${x} ${y} q 6 -14 16 -16 q -4 12 -16 16 z`} fill="currentColor" fillOpacity={0.08 + i * 0.02} />
            <path d={`M${x + 6} ${y - 2} q 4 12 14 14 q -2 -10 -14 -14 z`} fill="currentColor" fillOpacity={0.06} />
          </g>
        );
      })}
      <circle cx="156" cy="12" r="2.2" fill="currentColor" fillOpacity=".5" />
    </svg>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-gold ${className}`} aria-hidden>
      <span className="h-px w-12 bg-current opacity-50 sm:w-20" />
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
        <path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" stroke="currentColor" strokeWidth=".8" />
      </svg>
      <span className="h-px w-12 bg-current opacity-50 sm:w-20" />
    </div>
  );
}
