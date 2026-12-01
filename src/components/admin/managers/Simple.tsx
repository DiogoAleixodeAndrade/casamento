"use client";
import { EntityManager } from "../EntityManager";
import type { FieldDef } from "../fields";
import { fmtDateTime } from "@/lib/format";

type Row = Record<string, unknown> & { id: string };
const thumb = (url: unknown) =>
  // eslint-disable-next-line @next/next/no-img-element
  url ? <img src={String(url)} alt="" className="h-12 w-12 shrink-0 rounded object-cover" /> : <div className="h-12 w-12 shrink-0 rounded bg-cream" />;

export function TimelineManager({ rows }: { rows: Row[] }) {
  const fields: FieldDef[] = [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "date_label", label: "Data exibida", type: "text", placeholder: "15 de outubro de 2025" },
    { name: "happened_on", label: "Data (para referência)", type: "date" },
    { name: "body", label: "Texto", type: "textarea", rows: 6 },
    { name: "photo_url", label: "Fotografia", type: "image" },
    { name: "visible", label: "Visível no site", type: "toggle" },
  ];
  return <EntityManager table="timeline_items" rows={rows} fields={fields} newLabel="Novo acontecimento"
    defaults={{ title: "", date_label: "", happened_on: null, body: "", photo_url: null, visible: true }}
    title={(r) => String(r.title)}
    render={(r) => <div className="flex items-center gap-3">{thumb(r.photo_url)}<div><p className="text-sm font-medium">{String(r.title)}</p><p className="text-xs text-ink/50">{String(r.date_label)}</p></div></div>} />;
}

export function EventsManager({ rows }: { rows: Row[] }) {
  const fields: FieldDef[] = [
    { name: "title", label: "Nome do evento", type: "text", required: true },
    { name: "kind", label: "Tipo", type: "select", options: [{ value: "ceremony", label: "Cerimônia" }, { value: "reception", label: "Recepção" }, { value: "other", label: "Outro" }] },
    { name: "starts_at", label: "Início", type: "datetime" },
    { name: "ends_at", label: "Término", type: "datetime" },
    { name: "venue_name", label: "Local", type: "text" },
    { name: "maps_query", label: "Busca no mapa", type: "text", hint: "Nome ou endereço usado no Google Maps/Waze" },
    { name: "address", label: "Endereço completo", type: "textarea", rows: 2 },
    { name: "description", label: "Descrição", type: "textarea", rows: 3 },
    { name: "photos", label: "Fotografias", type: "images" },
    { name: "visible", label: "Visível", type: "toggle" },
  ];
  return <EntityManager table="events" rows={rows} fields={fields} newLabel="Novo evento"
    defaults={{ title: "", kind: "ceremony", starts_at: null, ends_at: null, venue_name: "", maps_query: "", address: "", description: "", photos: [], visible: true }}
    title={(r) => String(r.title)}
    render={(r) => <div><p className="text-sm font-medium">{String(r.title)}</p><p className="text-xs text-ink/50">{fmtDateTime(r.starts_at as string)} · {String(r.venue_name)}</p></div>} />;
}

export function FaqManager({ rows }: { rows: Row[] }) {
  const fields: FieldDef[] = [
    { name: "category", label: "Categoria", type: "text", placeholder: "Horários" },
    { name: "question", label: "Pergunta", type: "text", required: true, full: true },
    { name: "answer", label: "Resposta", type: "textarea", rows: 5 },
    { name: "visible", label: "Visível", type: "toggle" },
  ];
  return <EntityManager table="faqs" rows={rows} fields={fields} newLabel="Nova pergunta" searchKeys={["question", "answer", "category"]}
    defaults={{ category: "Geral", question: "", answer: "", visible: true }}
    title={(r) => String(r.question)}
    render={(r) => <div><p className="text-xs uppercase tracking-wider text-gold">{String(r.category)}</p><p className="text-sm">{String(r.question)}</p></div>} />;
}

export function CategoryManager({ rows }: { rows: Row[] }) {
  return <EntityManager table="gift_categories" rows={rows} visibleKey={null} newLabel="Nova categoria"
    fields={[{ name: "name", label: "Nome", type: "text", required: true }, { name: "slug", label: "Identificador (slug)", type: "text", hint: "ex.: lua-de-mel" }]}
    defaults={{ name: "", slug: "" }} title={(r) => String(r.name)} />;
}

export function AlbumManager({ rows }: { rows: Row[] }) {
  return <EntityManager table="albums" rows={rows} newLabel="Novo álbum"
    fields={[{ name: "title", label: "Título", type: "text", required: true }, { name: "slug", label: "Slug", type: "text" }, { name: "description", label: "Descrição", type: "textarea", rows: 2 }, { name: "visible", label: "Visível", type: "toggle" }]}
    defaults={{ title: "", slug: "", description: "", visible: true }} title={(r) => String(r.title)} />;
}

export function MessagesList({ rows }: { rows: Row[] }) {
  return <EntityManager table="messages" rows={rows} reorder={false} visibleKey={null} newLabel="Adicionar recado" searchKeys={["author", "body"]}
    fields={[
      { name: "author", label: "Nome", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: [{ value: "pending", label: "Pendente" }, { value: "approved", label: "Aprovado" }, { value: "hidden", label: "Oculto" }] },
      { name: "body", label: "Mensagem", type: "textarea", rows: 5 },
    ]}
    defaults={{ author: "", body: "", status: "approved" }} title={(r) => `recado de ${r.author}`}
    render={(r) => <ModerationRow r={r} />}
    extraActions={(r) => <ModerationButtons r={r} />} />;
}

import { useTransition, useState } from "react";
import { saveRow } from "@/lib/admin/actions";
import { Badge, Btn, useToast } from "../ui";
import { useRouter } from "next/navigation";

function ModerationRow({ r }: { r: Row }) {
  return (
    <div>
      <div className="flex items-center gap-2"><p className="text-sm font-medium">{String(r.author)}</p><Badge status={String(r.status)} /><span className="text-xs text-ink/40">{fmtDateTime(r.created_at as string)}</span></div>
      <p className="mt-1 whitespace-pre-line text-sm text-ink/70">{String(r.body)}</p>
    </div>
  );
}
function ModerationButtons({ r }: { r: Row }) {
  const [status, setStatus] = useState(String(r.status));
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const set = (s: string) => start(async () => {
    const res = await saveRow("messages", r.id, { status: s });
    if (!res.ok) return toast("error", res.error);
    setStatus(s);
    toast("ok", s === "approved" ? "Recado aprovado e publicado." : "Recado ocultado.");
    router.refresh();
  });
  return (
    <>
      {status !== "approved" && <Btn size="sm" variant="outline" disabled={pending} onClick={() => set("approved")}>Aprovar</Btn>}
      {status !== "hidden" && <Btn size="sm" variant="ghost" disabled={pending} onClick={() => set("hidden")}>Ocultar</Btn>}
    </>
  );
}
