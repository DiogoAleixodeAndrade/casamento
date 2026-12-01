"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowser } from "@/lib/supabase/browser";
import { Btn, Field, inputCls } from "@/components/admin/ui";

export function LoginForm({ signedInWithoutAccess }: { signedInWithoutAccess: string | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (signedInWithoutAccess) {
    return (
      <div className="space-y-4 text-sm">
        <p>A conta <strong>{signedInWithoutAccess}</strong> não tem acesso ao painel.</p>
        <Btn className="w-full" variant="outline" onClick={async () => { await createBrowser().auth.signOut(); router.refresh(); }}>Sair</Btn>
      </div>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email"));
    setBusy(true);
    setMsg(null);
    const sb = createBrowser();
    if (mode === "reset") {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/admin/configuracoes%23senha` });
      setMsg(error ? { kind: "error", text: error.message } : { kind: "ok", text: "Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha." });
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password: String(fd.get("password")) });
      if (error) setMsg({ kind: "error", text: "E-mail ou senha inválidos." });
      else {
        router.replace("/admin");
        router.refresh();
      }
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="E-mail"><input name="email" type="email" required autoComplete="email" className={inputCls} /></Field>
      {mode === "login" && <Field label="Senha"><input name="password" type="password" required autoComplete="current-password" className={inputCls} /></Field>}
      {msg && <p role="alert" className={`text-sm ${msg.kind === "ok" ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p>}
      <Btn className="w-full" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Enviar link"}</Btn>
      <button type="button" className="w-full text-center text-xs text-cafe/70 underline" onClick={() => { setMode(mode === "login" ? "reset" : "login"); setMsg(null); }}>
        {mode === "login" ? "Esqueci minha senha" : "Voltar ao login"}
      </button>
    </form>
  );
}
