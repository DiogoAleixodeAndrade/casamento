"use client";
import { useRef, useState } from "react";
import type { Message } from "@/lib/types";
import { fmtDate } from "@/lib/format";
import { Reveal } from "./Reveal";

export function MessagesWall({ messages }: { messages: Message[] }) {
  const started = useRef(Date.now());
  const [state, setState] = useState<{ status: "idle" | "sending" | "ok" | "error"; msg?: string }>({ status: "idle" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState({ status: "sending" });
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        author: fd.get("author"), body: fd.get("body"), website: fd.get("website"),
        consent: fd.get("consent") === "on", startedAt: started.current,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setState({ status: "ok", msg: "Recebemos seu recado! Ele aparecerá aqui depois da aprovação dos noivos." });
      (e.target as HTMLFormElement).reset();
    } else setState({ status: "error", msg: json.error ?? "Não foi possível enviar agora. Tente novamente." });
  }

  return (
    <div className="grid gap-16 lg:grid-cols-5">
      <Reveal className="lg:col-span-2">
        <form onSubmit={submit} className="space-y-7">
          <div>
            <label className="label" htmlFor="m-author">Seu nome</label>
            <input id="m-author" name="author" required minLength={2} maxLength={80} className="field" autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="m-body">Sua mensagem</label>
            <textarea id="m-body" name="body" required minLength={2} maxLength={1200} rows={5} className="field resize-none" />
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <label className="flex items-start gap-3 font-serif text-base text-ink/70">
            <input type="checkbox" name="consent" required className="mt-1.5 accent-[rgb(var(--c-cafe))]" />
            Autorizo a exibição do meu nome e mensagem neste site após aprovação.
          </label>
          <button className="btn-solid w-full sm:w-auto" disabled={state.status === "sending"}>
            {state.status === "sending" ? "Enviando…" : "Enviar recado"}
          </button>
          {state.msg && (
            <p role="status" className={`font-serif text-lg ${state.status === "ok" ? "text-olive" : "text-red-800"}`}>{state.msg}</p>
          )}
        </form>
      </Reveal>
      <div className="space-y-10 lg:col-span-3">
        {messages.length === 0 && <p className="font-serif text-xl italic text-ink/50">Seja o primeiro a deixar um recado.</p>}
        {messages.map((m, i) => (
          <Reveal key={m.id} delay={Math.min(i, 4) * 0.05}>
            <figure className="border-l border-gold/50 pl-6">
              <blockquote className="whitespace-pre-line font-serif text-xl italic leading-relaxed text-ink/80">“{m.body}”</blockquote>
              <figcaption className="mt-3 font-sans text-[0.68rem] uppercase tracking-[0.22em] text-cafe">
                {m.author} <span className="text-gold">· {fmtDate(m.created_at, { day: "2-digit", month: "short", year: "numeric" })}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
