"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Copy, ExternalLink, KeyRound, MessageCircle, Save } from "lucide-react";
import { saveRow } from "@/lib/admin/actions";
import { regenerateCoupleToken } from "@/lib/admin/couples";
import type { Couple, Manual, Palette, SiteConfig } from "@/lib/types";
import { whatsappShare } from "@/lib/format";
import { ManualView } from "@/components/site/ManualView";
import { Btn, Field, inputCls, PageHeader, Panel, useToast } from "../ui";
import { FormGrid, type FieldDef } from "../fields";

const EMPTY_MANUAL: Omit<Manual, "id" | "couple_id"> = {
  personal_message: "", dress_guidelines: "", dress_length: "Longo", dress_reference_images: [], suit_color: "Fendi / areia",
  suit_guidelines: "", shirt: "Camisa branca", shoes: "Sapato social marrom", accessories: "", arrival_time: "", schedule: [],
  rehearsal: "", recommendations: "",
};

const MANUAL_FIELDS: FieldDef[] = [
  { name: "personal_message", label: "Mensagem personalizada dos noivos", type: "textarea", rows: 4 },
  { name: "dress_length", label: "Comprimento do vestido", type: "text" },
  { name: "arrival_time", label: "Horário de chegada", type: "text", placeholder: "14h30" },
  { name: "dress_guidelines", label: "Orientações sobre modelo do vestido", type: "textarea", rows: 3 },
  { name: "dress_reference_images", label: "Fotografias de referência dos vestidos", type: "images" },
  { name: "suit_color", label: "Cor do terno", type: "text" },
  { name: "shirt", label: "Camisa", type: "text" },
  { name: "suit_guidelines", label: "Orientações sobre o terno", type: "textarea", rows: 2 },
  { name: "shoes", label: "Sapatos", type: "text" },
  { name: "accessories", label: "Acessórios", type: "text" },
  { name: "schedule", label: "Cronograma", type: "schedule" },
  { name: "rehearsal", label: "Informações sobre o ensaio", type: "textarea", rows: 2 },
  { name: "recommendations", label: "Recomendações adicionais", type: "textarea", rows: 3 },
];

export function ManualEditor({ couple: c0, manual: m0, palettes, config, base }: {
  couple: Couple; manual: Manual | null; palettes: Palette[]; config: SiteConfig; base: string;
}) {
  const [couple, setCouple] = useState(c0);
  const [manual, setManual] = useState<Manual>(m0 ?? ({ ...EMPTY_MANUAL, id: "", couple_id: c0.id } as Manual));
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const url = `${base}/padrinhos/${couple.slug}${couple.visibility === "link" ? `?t=${couple.access_token}` : ""}`;

  const setC = (p: Partial<Couple>) => setCouple((c) => ({ ...c, ...p }));
  function pickPalette(p: Palette) {
    setC({ palette_id: p.id, dress_color_name: p.name, dress_hex: p.hex, tie_hex: p.hex });
    if (!manual.dress_reference_images.length && p.reference_images.length) setManual((m) => ({ ...m, dress_reference_images: p.reference_images }));
  }

  function save() {
    start(async () => {
      const { id: _id, access_token: _t, ...cData } = couple;
      void _id; void _t;
      const r1 = await saveRow("godparent_couples", couple.id, cData);
      if (!r1.ok) return toast("error", r1.error);
      const { id: mid, ...mData } = manual;
      const r2 = await saveRow("manuals", mid || null, { ...mData, couple_id: couple.id });
      if (!r2.ok) return toast("error", r2.error);
      if (!mid && r2.data) setManual((m) => ({ ...m, id: r2.data!.id }));
      toast("ok", "Manual salvo.");
      router.refresh();
    });
  }
  function regen() {
    if (!confirm("Gerar um novo link? O link anterior deixará de funcionar.")) return;
    start(async () => {
      const r = await regenerateCoupleToken(couple.id);
      if (!r.ok) return toast("error", r.error);
      setC({ access_token: r.token });
      toast("ok", "Novo link gerado.");
    });
  }

  const coupleFields: FieldDef[] = [
    { name: "godmother_name", label: "Madrinha", type: "text" },
    { name: "godfather_name", label: "Padrinho", type: "text" },
    { name: "slug", label: "Endereço (slug)", type: "text" },
    { name: "visibility", label: "Acesso", type: "select", options: [{ value: "public", label: "Público" }, { value: "link", label: "Somente link com token" }] },
    { name: "dress_color_name", label: "Nome da cor do vestido", type: "text" },
    { name: "dress_hex", label: "HEX do vestido", type: "color" },
    { name: "tie_hex", label: "HEX da gravata", type: "color", hint: "Normalmente igual ao vestido" },
    { name: "published", label: "Publicado", type: "toggle" },
    { name: "photo_url", label: "Fotografia do casal", type: "image" },
    { name: "short_message", label: "Mensagem curta (cartão no site)", type: "textarea", rows: 2 },
  ];

  return (
    <>
      <PageHeader title={`${couple.godmother_name} & ${couple.godfather_name}`} description="Manual personalizado do casal."
        actions={<>
          <Link href="/admin/padrinhos" className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm text-cafe hover:bg-cream"><ArrowLeft size={16} /> Voltar</Link>
          <Btn onClick={save} disabled={pending}><Save size={16} /> {pending ? "Salvando…" : "Salvar"}</Btn>
        </>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Panel title="Link individual">
            <div className="flex gap-2"><input readOnly className={inputCls} value={url} onFocus={(e) => e.currentTarget.select()} /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn size="sm" variant="outline" onClick={async () => { await navigator.clipboard.writeText(url); toast("ok", "Link copiado."); }}><Copy size={14} /> Copiar</Btn>
              <a className="inline-flex items-center gap-1 rounded-md border border-cafe/20 bg-white px-2.5 py-1.5 text-xs text-cafe" target="_blank" rel="noopener noreferrer"
                href={whatsappShare(`Preparamos um manual especial para vocês: ${url}`)}><MessageCircle size={14} /> WhatsApp</a>
              <a className="inline-flex items-center gap-1 rounded-md border border-cafe/20 bg-white px-2.5 py-1.5 text-xs text-cafe" target="_blank" href={`/padrinhos/${couple.slug}?t=${couple.access_token}`}><ExternalLink size={14} /> Abrir / PDF</a>
              <Btn size="sm" variant="ghost" onClick={regen}><KeyRound size={14} /> Novo token</Btn>
            </div>
            <p className="mt-2 text-xs text-ink/50">Salve antes de compartilhar para que o link reflita as alterações de endereço e acesso.</p>
          </Panel>
          <Panel title="Cor da madrinha">
            <div className="flex flex-wrap gap-2">
              {palettes.map((p) => (
                <button key={p.id} type="button" onClick={() => pickPalette(p)} title={`${p.name} ${p.hex}`}
                  className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs ${couple.dress_hex.toUpperCase() === p.hex.toUpperCase() ? "border-cafe" : "border-cafe/15"}`}>
                  <span className="h-6 w-6 rounded-full" style={{ background: p.hex }} />{p.name}
                </button>
              ))}
            </div>
          </Panel>
          <Panel title="Casal">
            <FormGrid fields={coupleFields} values={couple as unknown as Record<string, unknown>} onChange={(n, v) => setC({ [n]: v } as Partial<Couple>)} />
          </Panel>
          <Panel title="Manual">
            <FormGrid fields={MANUAL_FIELDS} values={manual as unknown as Record<string, unknown>} onChange={(n, v) => setManual((m) => ({ ...m, [n]: v }))} />
          </Panel>
        </div>
        <div>
          <Panel title="Pré-visualização" className="xl:sticky xl:top-6">
            <div className="paper max-h-[85vh] overflow-y-auto rounded border border-cafe/10 p-6">
              <ManualView couple={couple} manual={manual} config={config} />
            </div>
          </Panel>
          <Field label="" className="hidden"><span /></Field>
        </div>
      </div>
    </>
  );
}
