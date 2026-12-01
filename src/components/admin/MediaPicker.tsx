"use client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Library, Loader2, Trash2, Upload } from "lucide-react";
import { createBrowser } from "@/lib/supabase/browser";
import { Btn, Drawer, inputCls, useToast } from "./ui";
import { uploadFile } from "./upload";

type MediaRow = { id: string; url: string; alt: string; created_at: string; mime: string | null };

export function MediaLibraryDrawer({ open, onClose, onPick, multiple }: { open: boolean; onClose: () => void; onPick: (urls: string[]) => void; multiple?: boolean }) {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [sel, setSel] = useState<string[]>([]);
  useEffect(() => {
    if (!open) return;
    setSel([]);
    createBrowser().from("media").select("id,url,alt,created_at,mime").order("created_at", { ascending: false }).limit(300)
      .then(({ data }) => setItems((data ?? []) as MediaRow[]));
  }, [open]);
  return (
    <Drawer open={open} onClose={onClose} title="Biblioteca de mídia" wide
      footer={<><Btn variant="outline" onClick={onClose}>Cancelar</Btn><Btn disabled={!sel.length} onClick={() => { onPick(sel); onClose(); }}>Usar selecionada(s)</Btn></>}>
      {items.length === 0 && <p className="text-sm text-ink/50">Nenhum arquivo enviado ainda.</p>}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {items.filter((m) => !m.mime || m.mime.startsWith("image/")).map((m) => {
          const on = sel.includes(m.url);
          return (
            <button key={m.id} type="button" onClick={() => setSel((s) => (on ? s.filter((x) => x !== m.url) : multiple ? [...s, m.url] : [m.url]))}
              className={`relative aspect-square overflow-hidden rounded border-2 ${on ? "border-gold" : "border-transparent"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.alt} className="h-full w-full object-cover" loading="lazy" />
            </button>
          );
        })}
      </div>
    </Drawer>
  );
}

export function ImageInput({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  const toast = useToast();
  async function onFile(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    try {
      const up = await uploadFile(f);
      onChange(up.url);
    } catch (e) {
      toast("error", `Falha no upload: ${(e as Error).message}`);
    }
    setBusy(false);
  }
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded border border-cafe/15 bg-cream">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="text-cafe/30" />}
      </div>
      <div className="flex-1 space-y-2">
        <input className={inputCls} value={value ?? ""} placeholder="URL da imagem" onChange={(e) => onChange(e.target.value || null)} />
        <div className="flex flex-wrap gap-2">
          <Btn type="button" size="sm" variant="outline" onClick={() => ref.current?.click()} disabled={busy}>
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Enviar
          </Btn>
          <Btn type="button" size="sm" variant="outline" onClick={() => setLib(true)}><Library size={14} /> Biblioteca</Btn>
          {value && <Btn type="button" size="sm" variant="ghost" onClick={() => onChange(null)}><Trash2 size={14} /> Remover</Btn>}
        </div>
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
      <MediaLibraryDrawer open={lib} onClose={() => setLib(false)} onPick={(u) => onChange(u[0] ?? null)} />
    </div>
  );
}

export function ImagesInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  const toast = useToast();
  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const urls: string[] = [];
    for (const f of Array.from(files)) {
      try {
        urls.push((await uploadFile(f)).url);
      } catch (e) {
        toast("error", `${f.name}: ${(e as Error).message}`);
      }
    }
    onChange([...value, ...urls]);
    setBusy(false);
  }
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const n = [...value];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {value.map((u, i) => (
          <div key={u + i} className="group relative aspect-square overflow-hidden rounded border border-cafe/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/60 px-1 py-0.5 text-[0.65rem] text-white opacity-0 transition group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} aria-label="Mover para esquerda">◀</button>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remover">✕</button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Mover para direita">▶</button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <Btn type="button" size="sm" variant="outline" onClick={() => ref.current?.click()} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Enviar imagens
        </Btn>
        <Btn type="button" size="sm" variant="outline" onClick={() => setLib(true)}><Library size={14} /> Biblioteca</Btn>
      </div>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
      <MediaLibraryDrawer open={lib} multiple onClose={() => setLib(false)} onPick={(u) => onChange([...value, ...u])} />
    </div>
  );
}
