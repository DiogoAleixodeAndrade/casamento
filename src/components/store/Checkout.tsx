"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, QrCode } from "lucide-react";
import { brl } from "@/lib/format";
import { useCart } from "./cart";

export function Checkout({ pixEnabled, cardEnabled }: { pixEnabled: boolean; cardEnabled: boolean }) {
  const cart = useCart();
  const router = useRouter();
  const started = useRef(Date.now());
  const [method, setMethod] = useState<"pix" | "card">(pixEnabled ? "pix" : "card");
  const [anonymous, setAnonymous] = useState(false);
  const [state, setState] = useState<{ sending: boolean; error?: string }>({ sending: false });

  if (!cart.ready) return null;
  if (cart.total === 0) {
    return (
      <div className="text-center">
        <p className="font-serif text-xl italic text-ink/70">Seu carrinho está vazio.</p>
        <Link href="/presentes" className="btn-line mt-8">Escolher presentes</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState({ sending: true });
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        buyer_name: fd.get("name"), buyer_email: fd.get("email"), buyer_phone: fd.get("phone"),
        message: fd.get("message"), anonymous, method, consent: fd.get("consent") === "on",
        website: fd.get("website"), startedAt: started.current,
        items: cart.lines.map((l) => ({ gift_id: l.gift_id, quantity: l.quantity })), custom_cents: cart.custom_cents,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ sending: false, error: json.error ?? "Não foi possível concluir." });
    cart.clear();
    router.push(`/pedido/${json.code}?t=${json.token}`);
  }

  return (
    <form onSubmit={submit} className="grid gap-16 lg:grid-cols-5">
      <div className="space-y-8 lg:col-span-3">
        <div>
          <label className="label" htmlFor="c-name">Seu nome *</label>
          <input id="c-name" name="name" className="field" required minLength={2} maxLength={100} autoComplete="name" />
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="c-email">E-mail (opcional)</label>
            <input id="c-email" name="email" type="email" className="field" maxLength={120} autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="c-phone">WhatsApp (opcional)</label>
            <input id="c-phone" name="phone" className="field" maxLength={30} autoComplete="tel" inputMode="tel" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="c-msg">Mensagem para os noivos</label>
          <textarea id="c-msg" name="message" rows={4} maxLength={1000} className="field resize-none" placeholder="Escreva algo especial…" />
        </div>
        <label className="flex items-start gap-3 font-serif text-lg text-ink/75">
          <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="mt-1.5" />
          Presente anônimo — os noivos não verão meu nome.
        </label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

        <fieldset>
          <legend className="label mb-4">Forma de pagamento</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {pixEnabled && (
              <button type="button" onClick={() => setMethod("pix")} aria-pressed={method === "pix"}
                className={`flex items-start gap-4 border p-5 text-left transition ${method === "pix" ? "border-cafe bg-cream" : "border-cafe/20 hover:border-cafe/50"}`}>
                <QrCode strokeWidth={1} className="mt-1 text-gold" />
                <span><span className="block font-display text-2xl text-cafe">Pix</span><span className="font-serif text-ink/65">QR Code ou copia e cola</span></span>
              </button>
            )}
            {cardEnabled && (
              <button type="button" onClick={() => setMethod("card")} aria-pressed={method === "card"}
                className={`flex items-start gap-4 border p-5 text-left transition ${method === "card" ? "border-cafe bg-cream" : "border-cafe/20 hover:border-cafe/50"}`}>
                <CreditCard strokeWidth={1} className="mt-1 text-gold" />
                <span><span className="block font-display text-2xl text-cafe">Cartão de crédito</span><span className="font-serif text-ink/65">À vista ou parcelado, via InfinitePay</span></span>
              </button>
            )}
          </div>
          {method === "card" && (
            <p className="mt-4 font-serif text-base italic text-ink/65">
              Você será direcionado ao checkout oficial da InfinitePay, onde verá o valor final e as condições de parcelamento antes de confirmar.
            </p>
          )}
        </fieldset>
        <label className="flex items-start gap-3 font-serif text-base text-ink/70">
          <input type="checkbox" name="consent" required className="mt-1.5" />
          <span>Concordo com o uso destes dados para registrar meu presente (<Link href="/privacidade" className="link-u">privacidade</Link>).</span>
        </label>
      </div>

      <aside className="lg:col-span-2">
        <div className="border border-cafe/15 p-7 lg:sticky lg:top-28">
          <p className="eyebrow text-cafe">Resumo do presente</p>
          <ul className="mt-5 divide-y divide-cafe/10">
            {cart.lines.map((l) => (
              <li key={l.gift_id} className="flex justify-between gap-4 py-3 font-serif text-lg">
                <span>{l.quantity}× {l.name}</span><span className="shrink-0 text-cafe">{brl(l.price_cents * l.quantity)}</span>
              </li>
            ))}
            {cart.custom_cents > 0 && (
              <li className="flex justify-between py-3 font-serif text-lg"><span>Contribuição livre</span><span className="text-cafe">{brl(cart.custom_cents)}</span></li>
            )}
          </ul>
          <div className="mt-4 flex items-baseline justify-between border-t border-cafe/15 pt-4">
            <span className="eyebrow text-cafe">Total</span><span className="font-display text-3xl text-cafe">{brl(cart.total)}</span>
          </div>
          {state.error && <p role="alert" className="mt-5 font-serif text-lg text-red-800">{state.error}</p>}
          <button className="btn-solid mt-6 w-full" disabled={state.sending}>
            {state.sending ? "Registrando…" : method === "pix" ? "Gerar Pix" : "Ir para o pagamento"}
          </button>
        </div>
      </aside>
    </form>
  );
}
