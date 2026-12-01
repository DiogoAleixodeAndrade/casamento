"use client";
import { useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { Copy, Loader2, RefreshCcw, Trash2, Upload } from "lucide-react";
import { createBrowser } from "@/lib/supabase/browser";
import { deleteMedia, updateMediaMeta } from "@/lib/admin/media";
import { Btn, Empty, inputCls, useToast } from "../ui";
import { uploadFile } from "../upload";

type M = { id: string; url: string; path: string; mime: string | null; size_bytes: number | null; width: number | null; height: number | null; alt: string; created_at: string };

export function MediaAdmin({ items: initial }: { items: M[] }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const [replacing, setReplacing] = useState<M | null>(null);
  const toast = useToast();

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    for (const [i, f] of list.entries()) {
      setBusy(`Enviando ${i + 1}/${list.length}`);
      try {
        const up = await uploadFile(f, "biblioteca");
        setItems((x) => [{ id: up.id ?? up.path, url: up.url, path: up.path, mime: f.type, size_bytes: f.size, width: up.width, height: up.height, alt: f.name, created_at: new Date().toISOString() }, ...x]);
      } catch (e) { toast("error", (e as Error).message); }
    }
    setBusy(null);
  }
  async function replace(file?: File) {
    if (!file || !replacing) return;
    setBusy("Substituindo…");
    try {
      const blob = file.type.startsWith("image/") ? await imageCompression(file, { maxWidthOrHeight: 2400, maxSizeMB: 1.2, fileType: "image/webp" }) : file;
      const { error } = await createBrowser().storage.from("media").update(replacing.path, blob, { upsert: true, contentType: blob.type, cacheControl: "60" });
      if (error) throw new Error(error.message);
      toast("ok", "Arquivo substituído (mesma URL). Pode levar alguns minutos para atualizar em cache.");
      setItems((x) => x.map((m) => (m.id === replacing.id ? { ...m, url: `${m.url.split("?")[0]}?v=${Date.now()}` } : m)));
    } catch (e) { toast("error", (e as Error).message); }
    setReplacing(null);
    setBusy(null);
  }
  async function remove(m: M) {
    if (!confirm("Excluir este arquivo?")) return;
    let r = await deleteMedia(m.id);
    if (!r.ok && "inUse" in r && r.inUse) {
      if (!confirm(`Este arquivo está em uso em: ${r.inUse.join(", ")}. Excluir mesmo assim? As imagens nesses locais ficarão quebradas.`)) return;
      r = await deleteMedia(m.id, true);
    }
    if (!r.ok) return toast("error", r.error);
    setItems((x) => x.filter((y) => y.id !== m.id));
    toast("ok", "Arquivo excluído.");
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <Btn onClick={() => ref.current?.click()} disabled={!!busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {busy ?? "Enviar arquivos"}</Btn>
        <p className="text-xs text-ink/50">Imagens são comprimidas para WebP automaticamente. Total: {items.length} arquivo(s).</p>
        <input ref={ref} type="file" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
        <input ref={replaceRef} type="file" className="hidden" onChange={(e) => replace(e.target.files?.[0])} />
      </div>
      {items.length === 0 ? <Empty>Nenhum arquivo ainda.</Empty> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((m) => (
            <div key={m.id} className="overflow-hidden rounded-md border border-cafe/10 bg-white">
              {m.mime?.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <a href={m.url} target="_blank" rel="noreferrer"><img src={m.url} alt={m.alt} className="aspect-square w-full object-cover" loading="lazy" /></a>
              ) : <div className="flex aspect-square items-center justify-center bg-cream text-xs text-ink/50">{m.mime ?? "arquivo"}</div>}
              <div className="space-y-1 p-2">
                <input className={`${inputCls} py-1 text-xs`} defaultValue={m.alt} placeholder="Texto alternativo" onBlur={(e) => updateMediaMeta(m.id, e.target.value)} />
                <p className="text-[0.65rem] text-ink/45">{m.width && `${m.width}×${m.height} · `}{m.size_bytes ? `${Math.round(m.size_bytes / 1024)} KB` : ""}</p>
                <div className="flex justify-between">
                  <Btn size="sm" variant="ghost" title="Copiar URL" onClick={async () => { await navigator.clipboard.writeText(m.url); toast("ok", "URL copiada."); }}><Copy size={13} /></Btn>
                  <Btn size="sm" variant="ghost" title="Substituir" onClick={() => { setReplacing(m); replaceRef.current?.click(); }}><RefreshCcw size={13} /></Btn>
                  <Btn size="sm" variant="ghost" title="Excluir" onClick={() => remove(m)}><Trash2 size={13} className="text-red-700" /></Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
