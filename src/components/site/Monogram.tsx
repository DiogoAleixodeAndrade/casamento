export function Monogram({ text, size = 120, className = "", light = false }: { text: string; size?: number; className?: string; light?: boolean }) {
  const parts = text.split("&").map((p) => p.trim());
  const two = parts.length === 2;
  return (
    <div
      className={`relative inline-flex items-center justify-center ${light ? "text-ivory" : "text-cafe"} ${className}`}
      style={{ width: size, height: size }}
      aria-label={`Monograma ${text}`}
      role="img"
    >
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
        <circle cx="60" cy="60" r="57" stroke="currentColor" strokeOpacity=".55" strokeWidth=".6" />
        <circle cx="60" cy="60" r="52" stroke="currentColor" strokeOpacity=".35" strokeWidth=".4" strokeDasharray="1 3" />
        <path d="M30 98 q 30 14 60 0" stroke="currentColor" strokeOpacity=".5" strokeWidth=".6" />
        <path d="M30 22 q 30 -14 60 0" stroke="currentColor" strokeOpacity=".5" strokeWidth=".6" />
      </svg>
      {two ? (
        <span className="relative font-script leading-none" style={{ fontSize: size * 0.4 }}>
          {parts[0]}
          <span className="mx-0.5 font-display italic text-gold" style={{ fontSize: size * 0.2 }}>&amp;</span>
          {parts[1]}
        </span>
      ) : (
        <span className="relative font-script leading-none" style={{ fontSize: size * 0.38 }}>{text}</span>
      )}
    </div>
  );
}
