export function Swatches({ colors, size = 36, crossed = false }: { colors: string[]; size?: number; crossed?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      {colors.map((c) => (
        <span key={c} className="relative inline-block rounded-full ring-1 ring-cafe/15" style={{ background: c, width: size, height: size }} title={c}>
          {crossed && <span className="absolute left-1/2 top-1/2 h-px w-[130%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-cafe/60" />}
        </span>
      ))}
    </div>
  );
}
