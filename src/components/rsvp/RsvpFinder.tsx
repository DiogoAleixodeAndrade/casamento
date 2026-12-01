"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

type Result = { token: string; name: string; people: number };

export function RsvpFinder() {
  const [q, setQ] = useState("");
  const [state, setState] = useState<{ loading: boolean; results: Result[] | null; error?: string }>({ loading: false, results: null });

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setState({ loading: true, results: null });
    const res = await fetch("/api/rsvp/lookup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: q }) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) setState({ loading: false, results: null, error: json.error ?? "Erro ao buscar." });
    else setState({ loading: false, results: json.results });
  }

  return (
    <div className="mx-auto max-w-xl">
      <form onSubmit={search} className="flex items-end gap-4">
        <div className="flex-1">
          <label htmlFor="rsvp-q" className="label">Seu nome completo ou código do convite</label>
          <input id="rsvp-q" value={q} onChange={(e) => setQ(e.target.value)} className="field" placeholder="Ex.: Maria Souza ou SILVA1" minLength={3} required autoComplete="name" />
        </div>
        <button className="btn-solid px-5" disabled={state.loading} aria-label="Buscar convite">
          <Search size={16} />
        </button>
      </form>
      {state.error && <p role="alert" className="mt-6 font-serif text-lg text-red-800">{state.error}</p>}
      {state.results && (
        <div className="mt-10" aria-live="polite">
          {state.results.length === 0 ? (
            <p className="font-serif text-lg italic text-ink/70">
              Não encontramos seu convite. Tente o nome como está no convite, ou o código individual que enviamos.
            </p>
          ) : (
            <ul className="divide-y divide-cafe/15 border-y border-cafe/15">
              {state.results.map((r) => (
                <li key={r.token}>
                  <Link href={`/rsvp/${r.token}`} className="group flex items-center justify-between py-5">
                    <span>
                      <span className="block font-display text-2xl text-cafe">{r.name}</span>
                      <span className="font-sans text-xs uppercase tracking-[0.2em] text-cafe/60">{r.people} pessoa(s) no convite</span>
                    </span>
                    <ArrowRight strokeWidth={1} className="text-gold transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
