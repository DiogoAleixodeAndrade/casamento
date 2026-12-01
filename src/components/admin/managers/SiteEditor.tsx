"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, RefreshCw, Rocket, Undo2, Upload } from "lucide-react";
import type { Section, SiteConfig } from "@/lib/types";
import { FONT_OPTIONS } from "@/lib/defaults";
import { fmtDateTime } from "@/lib/format";
import { discardDraft, publishSite, saveDraft } from "@/lib/admin/site";
import { reorderRows, saveRow } from "@/lib/admin/actions";
import { Btn, Field, inputCls, PageHeader, Panel, Toggle, useToast, cx } from "../ui";
import { FieldInput, type FieldDef } from "../fields";
import { uploadFile } from "../upload";

type Path = string;
const get = (o: unknown, p: Path) => p.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown>)?.[k], o);
function set<T>(o: T, p: Path, v: unknown): T {
  const keys = p.split(".");
  const clone = structuredClone(o) as Record<string, unknown>;
  let cur = clone;
  keys.slice(0, -1).forEach((k) => { cur[k] = { ...(cur[k] as object) }; cur = cur[k] as Record<string, unknown>; });
  cur[keys[keys.length - 1]] = v;
  return clone as T;
}

type F = FieldDef & { path: string };
const f = (path: string, label: string, type: FieldDef["type"] = "text", extra: Partial<FieldDef> = {}): F => ({ path, name: path, label, type, ...extra });
const fontOpts = (k: keyof typeof FONT_OPTIONS) => FONT_OPTIONS[k].map((x) => ({ value: x, label: x }));

const TABS: { id: string; label: string; fields: F[] }[] = [
  { id: "identidade", label: "Identidade", fields: [
    f("couple.bride", "Nome da noiva"), f("couple.groom", "Nome do noivo"), f("couple.monogram", "Monograma", "text", { hint: "Ex.: D&D" }),
    f("couple.logoUrl", "Logotipo (substitui o monograma na abertura)", "image"),
  ] },
  { id: "abertura", label: "Abertura", fields: [
    f("hero.kicker", "Chamada superior"), f("wedding.dateLabel", "Data por extenso"),
    f("wedding.date", "Data e horário do casamento", "datetime", { hint: "Usado na contagem regressiva" }), f("wedding.city", "Cidade"),
    f("hero.phrase", "Frase romântica", "textarea", { rows: 2 }),
    f("hero.photoUrl", "Fotografia de capa (desktop)", "image"), f("hero.photoMobileUrl", "Fotografia de capa (celular, vertical)", "image"),
    f("hero.showCountdown", "Exibir contagem regressiva", "toggle"), f("hero.ctaRsvp", "Texto do botão de presença"), f("hero.ctaGifts", "Texto do botão de presentes"),
  ] },
  { id: "aparencia", label: "Cores & fontes", fields: [
    f("theme.colors.ivory", "Fundo (off-white)", "color"), f("theme.colors.cream", "Fundo alternativo (marfim)", "color"),
    f("theme.colors.cafe", "Marrom café (texto/botões)", "color"), f("theme.colors.ink", "Texto principal", "color"),
    f("theme.colors.champagne", "Bege champagne", "color"), f("theme.colors.gold", "Dourado envelhecido", "color"), f("theme.colors.olive", "Verde oliva", "color"),
    f("theme.fonts.display", "Fonte dos títulos", "select", { options: fontOpts("display") }), f("theme.fonts.serif", "Fonte dos textos", "select", { options: fontOpts("serif") }),
    f("theme.fonts.script", "Fonte cursiva (nomes)", "select", { options: fontOpts("script") }), f("theme.fonts.sans", "Fonte de apoio (menus)", "select", { options: fontOpts("sans") }),
  ] },
  { id: "local", label: "Local", fields: [
    f("venue.name", "Nome do local"), f("venue.mapsQuery", "Busca no mapa", "text", { hint: "Nome ou endereço para Google Maps/Waze" }),
    f("venue.address", "Endereço completo", "textarea", { rows: 2 }), f("venue.parking", "Estacionamento", "textarea", { rows: 2 }),
    f("venue.notes", "Informações importantes (uma por linha)", "lines"), f("venue.photos", "Fotografias do espaço", "images"),
  ] },
  { id: "dresscode", label: "Dress code", fields: [
    f("dressCode.style", "Estilo"), f("dressCode.intro", "Introdução", "textarea", { rows: 2 }),
    f("dressCode.women", "Orientações para mulheres", "textarea", { rows: 3 }), f("dressCode.men", "Orientações para homens", "textarea", { rows: 3 }),
    f("dressCode.suggestedColors", "Cores sugeridas para mulheres (HEX, uma por linha)", "lines"), f("dressCode.menColors", "Tons sugeridos para homens (HEX)", "lines"),
    f("dressCode.avoid", "Texto: cores a evitar", "textarea", { rows: 2 }), f("dressCode.avoidColors", "Cores a evitar (HEX)", "lines"),
    f("dressCode.womenImages", "Referências femininas", "images"), f("dressCode.menImages", "Referências masculinas", "images"),
  ] },
  { id: "rsvp", label: "RSVP & presentes", fields: [
    f("rsvp.deadline", "Data limite para confirmar/alterar", "datetime"), f("rsvp.intro", "Texto de introdução", "textarea", { rows: 2 }),
    f("rsvp.messageYes", "Mensagem ao confirmar presença", "textarea", { rows: 2 }), f("rsvp.messageNo", "Mensagem ao informar ausência", "textarea", { rows: 2 }),
    f("gifts.intro", "Introdução da lista de presentes", "textarea", { rows: 2 }), f("gifts.thanks", "Mensagem de agradecimento do presente", "textarea", { rows: 2 }),
  ] },
  { id: "contato", label: "Contato & música", fields: [
    f("contact.whatsapp", "WhatsApp (com DDI e DDD)", "text", { placeholder: "5521999999999" }), f("contact.email", "E-mail"), f("contact.instagram", "Instagram"),
    f("contact.phrase", "Frase de contato no rodapé"), f("footer.phrase", "Frase cursiva do rodapé"),
    f("music.enabled", "Exibir botão de música", "toggle"), f("music.title", "Nome da música"), f("music.url", "Arquivo de música (URL .mp3)", "text", { full: true }),
  ] },
];

export function SiteEditor({ initial, sections: initialSections, publishedAt, updatedAt }: { initial: SiteConfig; sections: Section[]; publishedAt: string | null; updatedAt: string | null }) {
  const [config, setConfig] = useState(initial);
  const [tab, setTab] = useState(TABS[0].id);
  const [sections, setSections] = useState(initialSections);
  const [saveState, setSaveState] = useState<"saved" | "dirty" | "saving">("saved");
  const [published, setPublished] = useState(publishedAt);
  const [hasDraft, setHasDraft] = useState(Boolean(updatedAt && publishedAt && updatedAt > publishedAt));
  const [pending, start] = useTransition();
  const iframe = useRef<HTMLIFrameElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const audioRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const reload = () => { if (iframe.current) iframe.current.src = `/api/preview?to=/&t=${Date.now()}`; };

  useEffect(() => {
    if (saveState !== "dirty") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setSaveState("saving");
      const r = await saveDraft(config);
      if (!r.ok) { toast("error", r.error); setSaveState("dirty"); return; }
      setSaveState("saved");
      setHasDraft(true);
      reload();
    }, 1200);
    return () => clearTimeout(timer.current);
  }, [config, saveState, toast]);

  const update = (path: string, v: unknown) => { setConfig((c) => set(c, path, v)); setSaveState("dirty"); };

  function publish() {
    start(async () => {
      if (saveState !== "saved") { const r = await saveDraft(config); if (!r.ok) return toast("error", r.error); setSaveState("saved"); }
      const r = await publishSite();
      if (!r.ok) return toast("error", r.error);
      setPublished(r.publishedAt);
      setHasDraft(false);
      toast("ok", "Site publicado! As alterações já estão no ar.");
    });
  }
  function discard() {
    if (!confirm("Descartar o rascunho e voltar para a versão publicada?")) return;
    start(async () => { await discardDraft(); location.reload(); });
  }
  function updateSection(key: string, patch: Partial<Section>) {
    setSections((s) => s.map((x) => (x.key === key ? { ...x, ...patch } : x)));
    start(async () => {
      const r = await saveRow("sections", key, patch);
      if (!r.ok) toast("error", r.error); else { setHasDraft(true); reload(); }
    });
  }
  function moveSection(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= sections.length) return;
    const n = [...sections];
    [n[i], n[j]] = [n[j], n[i]];
    setSections(n);
    start(async () => { await reorderRows("sections", n.map((s) => s.key)); setHasDraft(true); reload(); });
  }
  async function uploadAudio(file?: File) {
    if (!file) return;
    try { const up = await uploadFile(file, "musica"); update("music.url", up.url); toast("ok", "Música enviada."); }
    catch (e) { toast("error", (e as Error).message); }
  }

  const current = TABS.find((t) => t.id === tab);
  return (
    <>
      <PageHeader title="Site & aparência" description="Alterações são salvas como rascunho automaticamente. Publique quando estiver tudo certo."
        actions={<>
          <span className="self-center text-xs text-ink/50">
            {saveState === "saving" ? "Salvando rascunho…" : saveState === "dirty" ? "Alterações não salvas" : "Rascunho salvo"}
            {published && ` · publicado ${fmtDateTime(published)}`}
          </span>
          {hasDraft && <Btn variant="ghost" onClick={discard} disabled={pending}><Undo2 size={16} /> Descartar</Btn>}
          <a href="/api/preview?to=/" target="_blank" className="inline-flex items-center gap-2 rounded-md border border-cafe/20 bg-white px-4 py-2 text-sm text-cafe"><ExternalLink size={16} /> Pré-visualizar</a>
          <Btn onClick={publish} disabled={pending}>{pending ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />} Publicar</Btn>
        </>} />
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <div className="flex flex-wrap gap-1 rounded-md border border-cafe/10 bg-white p-1">
            {[...TABS.map((t) => ({ id: t.id, label: t.label })), { id: "secoes", label: "Seções" }].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={cx("rounded px-3 py-1.5 text-sm", tab === t.id ? "bg-cafe text-ivory" : "text-cafe hover:bg-cream")}>{t.label}</button>
            ))}
          </div>
          {current && (
            <Panel>
              <div className="grid gap-4 sm:grid-cols-2">
                {current.fields.map((fd) => (
                  <Field key={fd.path} label={fd.label} hint={fd.hint}
                    className={fd.full || ["textarea", "image", "images", "lines"].includes(fd.type) ? "sm:col-span-2" : ""}>
                    <FieldInput def={fd} value={get(config, fd.path)} onChange={(v) => update(fd.path, v)} />
                  </Field>
                ))}
                {tab === "contato" && (
                  <div className="sm:col-span-2">
                    <Btn variant="outline" size="sm" onClick={() => audioRef.current?.click()}><Upload size={14} /> Enviar arquivo de música</Btn>
                    <input ref={audioRef} type="file" accept="audio/*" className="hidden" onChange={(e) => uploadAudio(e.target.files?.[0])} />
                    <p className="mt-1 text-xs text-ink/50">A música só toca quando o visitante clica no botão. Use apenas músicas com direito de uso.</p>
                  </div>
                )}
              </div>
            </Panel>
          )}
          {tab === "secoes" && (
            <Panel title="Ordem, visibilidade e textos das seções">
              <ul className="space-y-3">
                {sections.map((s, i) => (
                  <li key={s.key} className="rounded-md border border-cafe/10 p-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex flex-col"><button onClick={() => moveSection(i, -1)} aria-label="Subir"><ArrowUp size={14} /></button><button onClick={() => moveSection(i, 1)} aria-label="Descer"><ArrowDown size={14} /></button></div>
                      <p className="flex-1 font-medium">{s.title || s.key} <span className="text-xs text-ink/40">({s.key})</span></p>
                      <Toggle checked={s.visible} onChange={(v) => updateSection(s.key, { visible: v })} label="Visível" />
                      <Toggle checked={s.in_menu} onChange={(v) => updateSection(s.key, { in_menu: v })} label="No menu" />
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      <input className={inputCls} defaultValue={s.menu_label} placeholder="Rótulo no menu" onBlur={(e) => e.target.value !== s.menu_label && updateSection(s.key, { menu_label: e.target.value })} />
                      <input className={inputCls} defaultValue={s.title} placeholder="Título" onBlur={(e) => e.target.value !== s.title && updateSection(s.key, { title: e.target.value })} />
                      <input className={inputCls} defaultValue={s.subtitle} placeholder="Subtítulo" onBlur={(e) => e.target.value !== s.subtitle && updateSection(s.key, { subtitle: e.target.value })} />
                      <textarea className={`${inputCls} sm:col-span-3`} rows={2} defaultValue={s.body} placeholder="Texto de introdução" onBlur={(e) => e.target.value !== s.body && updateSection(s.key, { body: e.target.value })} />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        <Panel title="Pré-visualização do rascunho" className="2xl:sticky 2xl:top-6 2xl:self-start" actions={<Btn size="sm" variant="ghost" onClick={reload}><RefreshCw size={14} /></Btn>}>
          <iframe ref={iframe} src="/api/preview?to=/" title="Pré-visualização" className="h-[75vh] w-full rounded border border-cafe/10 bg-white" />
        </Panel>
      </div>
    </>
  );
}
