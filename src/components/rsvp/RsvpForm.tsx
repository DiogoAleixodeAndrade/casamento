"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import type { Guest } from "@/lib/types";
import { Divider } from "@/components/site/Ornament";

type Row = { id: string; name: string; attending: boolean | null; dietary: string; is_companion: boolean; is_child: boolean };

export function RsvpForm({ token, groupName, guests, maxPeople, childrenAllowed, closed, initialMessage }: {
  token: string; groupName: string; guests: Guest[]; maxPeople: number; childrenAllowed: boolean; closed: boolean; initialMessage: string;
}) {
  const started = useRef(Date.now());
  const [rows, setRows] = useState<Row[]>(guests.map((g) => ({
    id: g.id, name: g.name, attending: g.attending, dietary: g.dietary, is_companion: g.is_companion, is_child: g.is_child,
  })));
  const [message, setMessage] = useState(initialMessage);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<{ status: "idle" | "sending" | "done" | "error"; msg?: string; attending?: number }>({ status: "idle" });

  const set = (id: string, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const count = rows.filter((r) => r.attending).length;
  const unanswered = rows.some((r) => r.attending === null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ status: "sending" });
    const res = await fetch("/api/rsvp/submit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token, message, consent, startedAt: started.current,
        guests: rows.map((r) => ({ id: r.id, name: r.is_companion ? r.name : undefined, attending: Boolean(r.attending), dietary: r.dietary })),
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) setState({ status: "done", msg: json.message, attending: json.attending });
    else setState({ status: "error", msg: json.error ?? "Não foi possível enviar." });
  }

  if (state.status === "done") {
    return (
      <div className="mx-auto max-w-xl text-center" role="status">
        <p className="font-script text-6xl text-gold">{state.attending ? "Obrigado!" : "Com carinho"}</p>
        <Divider className="mt-6" />
        <p className="mt-8 font-serif text-2xl leading-relaxed text-ink/80">{state.msg}</p>
        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={() => setState({ status: "idle" })} className="btn-line">Alterar resposta</button>
          <Link href="/presentes" className="btn-solid">Ver lista de presentes</Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl">
      <p className="text-center font-display text-3xl text-cafe">{groupName}</p>
      <p className="mt-2 text-center font-sans text-xs uppercase tracking-[0.2em] text-cafe/60">
        Até {maxPeople} pessoa(s) · {count} confirmada(s)
      </p>
      {closed && <p className="mt-8 border border-gold/40 p-5 text-center font-serif text-lg text-cafe">O prazo de confirmação foi encerrado. Para alterações, fale com os noivos.</p>}

      <ul className="mt-12 divide-y divide-cafe/15 border-y border-cafe/15">
        {rows.map((r) => {
          const blockedChild = r.is_child && !childrenAllowed;
          return (
            <li key={r.id} className="py-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                  {r.is_companion ? (
                    <>
                      <label className="label" htmlFor={`n-${r.id}`}>{r.is_child ? "Criança acompanhante" : "Acompanhante"}</label>
                      <input id={`n-${r.id}`} className="field" value={r.name} placeholder="Nome completo" disabled={closed || r.attending === false}
                        onChange={(e) => set(r.id, { name: e.target.value })} required={r.attending === true} maxLength={100} />
                    </>
                  ) : (
                    <p className="font-display text-2xl text-cafe">{r.name}{r.is_child && <span className="ml-2 font-sans text-xs uppercase tracking-[0.2em] text-gold">criança</span>}</p>
                  )}
                </div>
                <div className="flex gap-2" role="radiogroup" aria-label={`Presença de ${r.name || "acompanhante"}`}>
                  {[{ v: true, l: "Vou" }, { v: false, l: "Não vou" }].map((o) => (
                    <button type="button" key={o.l} role="radio" aria-checked={r.attending === o.v} disabled={closed || (blockedChild && o.v)}
                      onClick={() => set(r.id, { attending: o.v })}
                      className={`border px-5 py-2.5 font-sans text-[0.68rem] uppercase tracking-[0.2em] transition ${
                        r.attending === o.v ? "border-cafe bg-cafe text-ivory" : "border-cafe/25 text-cafe hover:border-cafe"
                      } disabled:opacity-40`}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
              {r.attending && (
                <div className="mt-5">
                  <label className="label" htmlFor={`d-${r.id}`}>Restrição alimentar (opcional)</label>
                  <input id={`d-${r.id}`} className="field" value={r.dietary} disabled={closed} maxLength={200}
                    placeholder="Ex.: vegetariano, sem glúten, alergia a camarão" onChange={(e) => set(r.id, { dietary: e.target.value })} />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-10">
        <label className="label" htmlFor="rsvp-msg">Observações ou recado para os noivos</label>
        <textarea id="rsvp-msg" rows={3} className="field resize-none" value={message} maxLength={800} disabled={closed} onChange={(e) => setMessage(e.target.value)} />
      </div>
      <label className="mt-8 flex items-start gap-3 font-serif text-base text-ink/70">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required className="mt-1.5" />
        <span>Autorizo o uso destes dados exclusivamente para a organização do casamento (<Link href="/privacidade" className="link-u">política de privacidade</Link>).</span>
      </label>
      {count > maxPeople && <p className="mt-6 text-center font-serif text-lg text-red-800">Este convite permite até {maxPeople} pessoa(s).</p>}
      {state.status === "error" && <p role="alert" className="mt-6 text-center font-serif text-lg text-red-800">{state.msg}</p>}
      <div className="mt-10 text-center">
        <button className="btn-solid min-w-[240px]" disabled={closed || unanswered || state.status === "sending" || count > maxPeople}>
          {state.status === "sending" ? "Enviando…" : "Enviar confirmação"}
        </button>
        {unanswered && !closed && <p className="mt-4 font-serif italic text-ink/60">Responda para cada pessoa do convite.</p>}
      </div>
    </form>
  );
}
