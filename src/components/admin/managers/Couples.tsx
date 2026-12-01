"use client";
import Link from "next/link";
import { Copy, FileText, MessageCircle } from "lucide-react";
import { EntityManager } from "../EntityManager";
import type { FieldDef } from "../fields";
import { Badge, Btn, useToast } from "../ui";
import { slugify, whatsappShare } from "@/lib/format";

type Row = Record<string, unknown> & { id: string };

export function coupleUrl(base: string, r: Record<string, unknown>) {
  return `${base}/padrinhos/${r.slug}${r.visibility === "link" ? `?t=${r.access_token}` : ""}`;
}

export function PalettesManager({ rows }: { rows: Row[] }) {
  const fields: FieldDef[] = [
    { name: "name", label: "Nome da cor", type: "text", required: true },
    { name: "hex", label: "Código HEX", type: "color", required: true },
    { name: "reference_images", label: "Imagens de referência de vestidos", type: "images" },
    { name: "visible", label: "Exibir na paleta do site", type: "toggle" },
  ];
  return <EntityManager table="palettes" rows={rows} fields={fields} newLabel="Nova cor" defaults={{ name: "", hex: "#CD9699", reference_images: [], visible: true }}
    title={(r) => String(r.name)}
    render={(r) => <div className="flex items-center gap-3"><span className="h-8 w-8 rounded-full ring-1 ring-cafe/10" style={{ background: String(r.hex) }} /><div><p className="text-sm font-medium">{String(r.name)}</p><p className="text-xs uppercase text-ink/50">{String(r.hex)}</p></div></div>} />;
}

export function CouplesManager({ rows, base }: { rows: Row[]; base: string }) {
  const toast = useToast();
  const fields: FieldDef[] = [
    { name: "godmother_name", label: "Madrinha", type: "text", required: true },
    { name: "godfather_name", label: "Padrinho", type: "text", required: true },
    { name: "slug", label: "Endereço do manual", type: "text", hint: "/padrinhos/ana-e-bruno — gerado automaticamente se vazio" },
    { name: "visibility", label: "Acesso ao manual", type: "select", options: [{ value: "public", label: "Público (aparece no site)" }, { value: "link", label: "Somente pelo link com token" }] },
    { name: "dress_color_name", label: "Cor do vestido", type: "text" },
    { name: "dress_hex", label: "HEX do vestido", type: "color" },
    { name: "photo_url", label: "Fotografia do casal", type: "image" },
    { name: "short_message", label: "Mensagem curta (aparece no site)", type: "textarea", rows: 2 },
    { name: "published", label: "Publicado", type: "toggle" },
  ];
  return (
    <EntityManager table="godparent_couples" rows={rows} fields={fields} newLabel="Novo casal" visibleKey="published" searchKeys={["godmother_name", "godfather_name"]}
      defaults={{ godmother_name: "", godfather_name: "", slug: "", visibility: "public", dress_color_name: "Rosa antigo", dress_hex: "#CD9699", photo_url: null, short_message: "", published: true }}
      title={(r) => `${r.godmother_name} & ${r.godfather_name}`}
      render={(r) => (
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 shrink-0 rounded-full ring-1 ring-cafe/10" style={{ background: String(r.dress_hex) }} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{String(r.godmother_name)} &amp; {String(r.godfather_name)}</p>
            <p className="truncate text-xs text-ink/50">{String(r.dress_color_name)} · /padrinhos/{String(r.slug)}</p>
          </div>
          <Badge status={String(r.visibility)} />
        </div>
      )}
      extraActions={(r) => (
        <>
          <Link href={`/admin/padrinhos/${r.id}`} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-cafe hover:bg-cream"><FileText size={14} /> Manual</Link>
          <Btn size="sm" variant="ghost" title="Copiar link" onClick={async () => { await navigator.clipboard.writeText(coupleUrl(base, r)); toast("ok", "Link copiado."); }}><Copy size={14} /></Btn>
          <a className="rounded-md px-2 py-1 text-cafe hover:bg-cream" title="Enviar pelo WhatsApp" target="_blank" rel="noopener noreferrer"
            href={whatsappShare(`Oi, ${String(r.godmother_name).split(" ")[0]} e ${String(r.godfather_name).split(" ")[0]}! Preparamos um manual especial para vocês: ${coupleUrl(base, r)}`)}>
            <MessageCircle size={14} />
          </a>
        </>
      )}
    />
  );
}

export const autoSlug = (gm: string, gf: string) => slugify(`${gm} e ${gf}`);
