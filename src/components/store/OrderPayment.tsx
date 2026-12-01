"use client";
import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { brl } from "@/lib/format";

type CardLink = { label: string; url: string; amount_cents: number };

export function OrderPayment(props: {
  code: string; token: string; method: "pix" | "card"; status: "pending" | "paid" | "cancelled"; reported: boolean;
  total_cents: number; pixPayload: string | null; qr: string | null; receiver: string; instructions: string;
  cardLinks: CardLink[]; missingCents: number; thanks: string;
}) {
  const [status, setStatus] = useState(props.status);
  const [reported, setReported] = useState(props.reported);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status !== "pending") return;
    const id = setInterval(async () => {
      const r = await fetch(`/api/orders/status?code=${props.code}&t=${props.token}`).then((x) => x.json()).catch(() => null);
      if (r?.status) setStatus(r.status);
    }, 20000);
    return () => clearInterval(id);
  }, [status, props.code, props.token]);

  async function copy() {
    if (!props.pixPayload) return;
    try {
      await navigator.clipboard.writeText(props.pixPayload);
    } catch {
      const t = document.createElement("textarea");
      t.value = props.pixPayload;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function report() {
    const r = await fetch("/api/orders/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: props.code, token: props.token }) });
    if (r.ok) setReported(true);
  }

  if (status === "paid") {
    return (
      <div className="border border-olive/40 bg-olive/5 p-8 text-center" role="status">
        <Check className="mx-auto text-olive" strokeWidth={1} size={40} />
        <p className="mt-4 font-display text-3xl text-cafe">Pagamento confirmado</p>
        <p className="mt-3 font-serif text-lg text-ink/75">{props.thanks}</p>
      </div>
    );
  }
  if (status === "cancelled") {
    return <p className="border border-cafe/20 p-8 text-center font-serif text-xl text-ink/75">Este pedido foi cancelado. Se precisar, faça um novo presente.</p>;
  }

  return (
    <div>
      {props.method === "pix" && props.pixPayload && (
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="mx-auto w-full max-w-[280px] border border-cafe/15 bg-white p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {props.qr && <img src={props.qr} alt={`QR Code Pix de ${brl(props.total_cents)}`} className="w-full" />}
          </div>
          <div>
            <p className="eyebrow">Pix · {brl(props.total_cents)}</p>
            <p className="mt-3 font-serif text-lg text-ink/75">Recebedor: <strong className="font-medium text-cafe">{props.receiver}</strong></p>
            <p className="mt-1 font-serif text-lg text-ink/75">Identificação: <strong className="font-medium text-cafe">{props.code}</strong></p>
            <label className="label mt-6" htmlFor="pix-code">Pix copia e cola</label>
            <textarea id="pix-code" readOnly value={props.pixPayload} rows={3} className="w-full resize-none border border-cafe/15 bg-cream/50 p-3 font-mono text-xs text-ink/80" onFocus={(e) => e.currentTarget.select()} />
            <button onClick={copy} className="btn-solid mt-3 w-full">{copied ? <><Check size={14} /> Copiado</> : <><Copy size={14} /> Copiar código</>}</button>
            {props.instructions && <p className="mt-5 font-serif text-base italic text-ink/65">{props.instructions}</p>}
          </div>
        </div>
      )}
      {props.method === "card" && (
        <div>
          {props.instructions && <p className="font-serif text-lg text-ink/75">{props.instructions}</p>}
          {props.cardLinks.length === 0 ? (
            <p className="mt-6 border border-gold/40 p-6 font-serif text-lg text-cafe">
              O link de pagamento por cartão ainda não foi cadastrado. Os noivos foram avisados do seu pedido {props.code}; você também pode pagar por Pix.
            </p>
          ) : (
            <ul className="mt-6 space-y-3">
              {props.cardLinks.map((l, i) => (
                <li key={i}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between border border-cafe/20 p-5 transition hover:border-cafe">
                    <span>
                      <span className="block font-display text-2xl text-cafe">{l.label}</span>
                      <span className="font-sans text-sm text-gold">{brl(l.amount_cents)} · checkout InfinitePay</span>
                    </span>
                    <ExternalLink strokeWidth={1} className="text-cafe" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {props.missingCents > 0 && props.cardLinks.length > 0 && (
            <p className="mt-4 font-serif text-base text-cafe">Para {brl(props.missingCents)} deste pedido ainda não há link de cartão — os noivos foram avisados e entrarão em contato, ou pague esta parte por Pix.</p>
          )}
          <p className="mt-4 font-serif text-base italic text-ink/60">Informe o código <strong>{props.code}</strong> na descrição do pagamento, se solicitado.</p>
        </div>
      )}

      <div className="mt-12 border-t border-cafe/15 pt-8 text-center">
        {reported ? (
          <p className="font-serif text-lg text-olive" role="status">
            Obrigado por avisar! Os noivos vão conferir o pagamento e a confirmação aparecerá aqui. Status atual: <strong>aguardando confirmação</strong>.
          </p>
        ) : (
          <>
            <p className="font-serif text-lg text-ink/70">Depois de pagar, avise os noivos para que eles confiram o recebimento.</p>
            <button onClick={report} className="btn-line mt-5">Já realizei o pagamento</button>
          </>
        )}
      </div>
    </div>
  );
}
