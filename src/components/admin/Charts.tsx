"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl } from "@/lib/format";

export function FinanceChart({ data }: { data: { label: string; cents: number }[] }) {
  if (data.every((d) => d.cents === 0)) return <p className="py-16 text-center text-sm text-ink/45">Nenhum pagamento confirmado nas últimas semanas.</p>;
  return (
    <div className="h-64" role="img" aria-label="Valor recebido por semana">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke="#2E241E" strokeOpacity={0.07} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#2E241E99" }} />
          <YAxis tickLine={false} axisLine={false} width={64} tick={{ fontSize: 11, fill: "#2E241E99" }} tickFormatter={(v) => brl(v).replace(",00", "")} />
          <Tooltip cursor={{ fill: "#A88A5514" }} formatter={(v) => [brl(Number(v ?? 0)), "Recebido"]}
            contentStyle={{ borderRadius: 6, border: "1px solid #4A342820", fontSize: 12 }} />
          <Bar dataKey="cents" fill="#4A3428" radius={[4, 4, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const RSVP_COLORS = { yes: "#4F7A3A", waiting: "#B8913A", no: "#B4515F" };

export function RsvpBar({ yes, no, waiting }: { yes: number; no: number; waiting: number }) {
  const total = yes + no + waiting || 1;
  const parts = [
    { key: "yes", label: "Confirmados", n: yes },
    { key: "waiting", label: "Pendentes", n: waiting },
    { key: "no", label: "Ausentes", n: no },
  ] as const;
  return (
    <div>
      <div className="flex h-4 w-full gap-[2px] overflow-hidden rounded" role="img" aria-label={`Confirmados ${yes}, pendentes ${waiting}, ausentes ${no}`}>
        {parts.filter((p) => p.n > 0).map((p) => (
          <div key={p.key} title={`${p.label}: ${p.n}`} style={{ width: `${(p.n / total) * 100}%`, background: RSVP_COLORS[p.key] }} />
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-3 gap-2 text-sm">
        {parts.map((p) => (
          <li key={p.key} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: RSVP_COLORS[p.key] }} />
            <span className="text-ink/70">{p.label}</span>
            <strong className="ml-auto font-medium text-ink">{p.n}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
