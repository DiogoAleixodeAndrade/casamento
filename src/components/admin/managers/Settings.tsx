"use client";
import { useState, useTransition } from "react";
import { Download, KeyRound, Loader2, Trash2, UserPlus } from "lucide-react";
import type { PaymentSettings, SiteConfig } from "@/lib/types";
import { createBrowser } from "@/lib/supabase/browser";
import { addAdmin, removeAdmin, savePaymentSettings } from "@/lib/admin/settings";
import { publishSite, saveDraft } from "@/lib/admin/site";
import { Btn, Field, inputCls, Panel, Toggle, useToast } from "../ui";

type Admin = { user_id: string; email: string; name: string | null; role: string };

export function SettingsAdmin({ payments: p0, config: c0, admins, me, webhookUrl }: {
  payments: PaymentSettings; config: SiteConfig; admins: Admin[]; me: { id: string; role: string }; webhookUrl: string;
}) {
  const [pay, setPay] = useState(p0);
  const [config, setConfig] = useState(c0);
  const [pending, start] = useTransition();
  const [pwd, setPwd] = useState({ a: "", b: "" });
  const [newAdmin, setNewAdmin] = useState({ email: "", name: "", role: "editor" as "owner" | "editor", password: "" });
  const toast = useToast();
  const P = <K extends keyof PaymentSettings>(k: K, v: PaymentSettings[K]) => setPay((x) => ({ ...x, [k]: v }));
  const C = <K extends keyof SiteConfig>(k: K, patch: Partial<SiteConfig[K]>) => setConfig((c) => ({ ...c, [k]: { ...(c[k] as object), ...patch } }));

  const saveConfig = (publish: boolean) => start(async () => {
    const r = await saveDraft(config);
    if (!r.ok) return toast("error", r.error);
    if (publish) { const r2 = await publishSite(); if (!r2.ok) return toast("error", r2.error); }
    toast("ok", publish ? "Salvo e publicado." : "Salvo no rascunho.");
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Pagamentos — Pix">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Toggle checked={pay.pix_enabled} onChange={(v) => P("pix_enabled", v)} label="Aceitar Pix" /></div>
          <Field label="Tipo de chave"><select className={inputCls} value={pay.pix_key_type ?? "email"} onChange={(e) => P("pix_key_type", e.target.value)}>
            <option value="email">E-mail</option><option value="cpf">CPF</option><option value="cnpj">CNPJ</option><option value="phone">Telefone</option><option value="random">Aleatória</option>
          </select></Field>
          <Field label="Chave Pix"><input className={inputCls} value={pay.pix_key ?? ""} onChange={(e) => P("pix_key", e.target.value)} /></Field>
          <Field label="Nome do recebedor" hint="Até 25 caracteres, sem acentos no QR"><input className={inputCls} value={pay.pix_receiver_name ?? ""} onChange={(e) => P("pix_receiver_name", e.target.value)} /></Field>
          <Field label="Cidade do recebedor"><input className={inputCls} value={pay.pix_receiver_city ?? ""} onChange={(e) => P("pix_receiver_city", e.target.value)} /></Field>
          <Field label="Instruções de pagamento" className="sm:col-span-2"><textarea rows={2} className={inputCls} value={pay.pix_instructions ?? ""} onChange={(e) => P("pix_instructions", e.target.value)} /></Field>
        </div>
        <p className="mt-3 text-xs text-ink/50">O QR Code é gerado com o valor e o número do pedido. Sem integração bancária, a confirmação é manual no Financeiro.</p>
      </Panel>
      <Panel title="Pagamentos — Cartão (InfinitePay)">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Toggle checked={pay.card_enabled} onChange={(v) => P("card_enabled", v)} label="Aceitar cartão de crédito" /></div>
          <Field label="InfiniteTag (handle)" hint="Seu usuário InfinitePay, para referência e integração futura"><input className={inputCls} value={pay.infinitepay_handle ?? ""} onChange={(e) => P("infinitepay_handle", e.target.value)} /></Field>
          <Field label="Taxa média estimada (%)" hint="Usada para sugerir o valor líquido"><input type="number" step="0.01" className={inputCls} value={pay.card_fee_percent} onChange={(e) => P("card_fee_percent", Number(e.target.value))} /></Field>
          <Field label="Link de pagamento genérico" className="sm:col-span-2" hint="Usado para contribuição livre e presentes sem link próprio (valor aberto, se a InfinitePay permitir)"><input className={inputCls} value={pay.infinitepay_generic_link ?? ""} onChange={(e) => P("infinitepay_generic_link", e.target.value || null)} /></Field>
          <Field label="Instruções" className="sm:col-span-2"><textarea rows={2} className={inputCls} value={pay.card_instructions ?? ""} onChange={(e) => P("card_instructions", e.target.value)} /></Field>
          <Field label="Reserva de estoque de pedidos pendentes (horas)"><input type="number" className={inputCls} value={pay.order_expiration_hours} onChange={(e) => P("order_expiration_hours", Number(e.target.value))} /></Field>
          <Field label="URL do webhook (cadastre na InfinitePay)" className="sm:col-span-2"><input readOnly className={`${inputCls} font-mono text-xs`} value={webhookUrl} onFocus={(e) => e.currentTarget.select()} /></Field>
        </div>
        <div className="mt-4 flex justify-end"><Btn disabled={pending} onClick={() => start(async () => { const r = await savePaymentSettings(pay); toast(r.ok ? "ok" : "error", r.ok ? "Pagamentos salvos." : r.error); })}>Salvar pagamentos</Btn></div>
      </Panel>

      <Panel title="SEO, domínio e compartilhamento">
        <div className="grid gap-3">
          <Field label="Título do site"><input className={inputCls} value={config.seo.title} onChange={(e) => C("seo", { title: e.target.value })} /></Field>
          <Field label="Descrição (Google e WhatsApp)"><textarea rows={2} className={inputCls} value={config.seo.description} onChange={(e) => C("seo", { description: e.target.value })} /></Field>
          <Field label="Imagem de compartilhamento (URL)" hint="Ideal 1200×630"><input className={inputCls} value={config.seo.ogImage} onChange={(e) => C("seo", { ogImage: e.target.value })} /></Field>
          <Field label="Domínio público" hint="Ex.: https://deboraediogo.com.br — usado nos links enviados por WhatsApp. Configure o domínio também na Vercel."><input className={inputCls} value={config.seo.siteUrl} onChange={(e) => C("seo", { siteUrl: e.target.value.replace(/\/$/, "") })} /></Field>
          <Toggle checked={config.privacy.indexable} onChange={(v) => C("privacy", { indexable: v })} label="Permitir que buscadores indexem o site" />
        </div>
      </Panel>
      <Panel title="Privacidade (LGPD) e manutenção">
        <div className="grid gap-3">
          <Field label="Política de privacidade"><textarea rows={6} className={inputCls} value={config.privacy.text} onChange={(e) => C("privacy", { text: e.target.value })} /></Field>
          <Toggle checked={config.maintenance.enabled} onChange={(v) => C("maintenance", { enabled: v })} label="Modo manutenção (somente administradores veem o site)" />
          <Field label="Mensagem de manutenção"><input className={inputCls} value={config.maintenance.message} onChange={(e) => C("maintenance", { message: e.target.value })} /></Field>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Btn variant="outline" disabled={pending} onClick={() => saveConfig(false)}>Salvar no rascunho</Btn>
          <Btn disabled={pending} onClick={() => saveConfig(true)}>{pending && <Loader2 size={14} className="animate-spin" />} Salvar e publicar</Btn>
        </div>
        <p className="mt-2 text-xs text-ink/50">“Salvar e publicar” também publica outras alterações pendentes do rascunho.</p>
      </Panel>

      <Panel title="Administradores">
        <ul className="divide-y divide-cafe/10 text-sm">
          {admins.map((a) => (
            <li key={a.user_id} className="flex items-center justify-between py-2">
              <span>{a.name || a.email} <span className="text-xs text-ink/50">· {a.email} · {a.role === "owner" ? "proprietário" : "editor"}</span></span>
              {me.role === "owner" && a.user_id !== me.id && (
                <Btn size="sm" variant="ghost" onClick={() => confirm(`Remover o acesso de ${a.email}?`) && start(async () => { const r = await removeAdmin(a.user_id); if (r.ok) location.reload(); else toast("error", r.error); })}><Trash2 size={14} className="text-red-700" /></Btn>
              )}
            </li>
          ))}
        </ul>
        {me.role === "owner" ? (
          <div className="mt-4 grid gap-2 border-t border-cafe/10 pt-4 sm:grid-cols-2">
            <input className={inputCls} placeholder="E-mail" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} />
            <input className={inputCls} placeholder="Nome" value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} />
            <input className={inputCls} type="password" placeholder="Senha inicial (vazio = convite por e-mail)" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} />
            <select className={inputCls} value={newAdmin.role} onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value as "owner" | "editor" })}>
              <option value="editor">Editor</option><option value="owner">Proprietário</option>
            </select>
            <Btn className="sm:col-span-2" disabled={pending || !newAdmin.email} onClick={() => start(async () => {
              const r = await addAdmin(newAdmin.email, newAdmin.name, newAdmin.role, newAdmin.password || undefined);
              if (r.ok) location.reload(); else toast("error", r.error);
            })}><UserPlus size={16} /> Adicionar administrador</Btn>
          </div>
        ) : <p className="mt-3 text-xs text-ink/50">Somente proprietários gerenciam administradores.</p>}
      </Panel>
      <div className="space-y-6">
        <Panel title="Alterar senha">
          <div id="senha" className="grid gap-2 sm:grid-cols-2">
            <input type="password" className={inputCls} placeholder="Nova senha (mín. 10 caracteres)" value={pwd.a} onChange={(e) => setPwd({ ...pwd, a: e.target.value })} autoComplete="new-password" />
            <input type="password" className={inputCls} placeholder="Repita a nova senha" value={pwd.b} onChange={(e) => setPwd({ ...pwd, b: e.target.value })} autoComplete="new-password" />
            <Btn className="sm:col-span-2" variant="outline" disabled={pending || pwd.a.length < 10 || pwd.a !== pwd.b} onClick={() => start(async () => {
              const { error } = await createBrowser().auth.updateUser({ password: pwd.a });
              if (error) toast("error", error.message); else { toast("ok", "Senha alterada."); setPwd({ a: "", b: "" }); }
            })}><KeyRound size={16} /> Alterar senha</Btn>
          </div>
        </Panel>
        <Panel title="Backup">
          <p className="text-sm text-ink/70">Baixe uma cópia completa (JSON) de convidados, presentes, pedidos, conteúdo e configurações. As imagens ficam no Supabase Storage.</p>
          <a href="/api/admin/backup" className="mt-3 inline-flex items-center gap-2 rounded-md bg-cafe px-4 py-2 text-sm text-ivory"><Download size={16} /> Baixar backup</a>
        </Panel>
      </div>
    </div>
  );
}
