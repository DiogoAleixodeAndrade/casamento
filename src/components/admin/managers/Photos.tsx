"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Upload } from "lucide-react";
import { deleteRow, reorderRows, saveRow } from "@/lib/admin/actions";
import { Btn, Empty, inputCls, useToast } from "../ui";
import { uploadFile } from "../upload";

type Photo = { id: string; url: string; caption: string; album_id: string | null; visible: boolean; sort_order: number };

export function PhotosManager({ photos: initial, albums }: { photos: Photo[]; albums: { id: string; title: string }[] }) {
  const [photos, setPhotos] = useState(initial);
  const [album, setAlbum] = useState<string>(albums[0]?.id ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [, start] = useTransition();
  const ref = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const router = useRouter();

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    let n = photos.length;
    for (const [i, f] of list.entries()) {
      setBusy(`Enviando ${i + 1} de ${list.length}…`);
      try {
        const up = await uploadFile(f, "galeria");
        const res = await saveRow("photos", null, { url: up.url, width: up.width, height: up.height, caption: "", album_id: album || null, visible: true, sort_order: ++n });
        if (res.ok && res.data) setPhotos((p) => [...p, { id: res.data!.id, url: up.url, caption: "", album_id: album || null, visible: true, sort_order: n }]);
        else if (!res.ok) toast("error", res.error);
      } catch (e) {
        toast("error", `${f.name}: ${(e as Error).message}`);
      }
    }
    setBusy(null);
    toast("ok", "Fotos enviadas e comprimidas.");
    router.refresh();
  }
  function update(id: string, patch: Partial<Photo>) {
    setPhotos((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    start(async () => {
      const res = await saveRow("photos", id, patch);
      if (!res.ok) toast("error", res.error);
    });
  }
  function move(from: number, to: number) {
    if (from === to) return;
    const next = [...photos];
    const [m] = next.splice(from, 1);
    next.splice(to, 0, m);
    setPhotos(next);
    start(async () => { await reorderRows("photos", next.map((p) => p.id)); });
  }
  function remove(p: Photo) {
    if (!confirm("Excluir esta foto da galeria?")) return;
    start(async () => {
      const res = await deleteRow("photos", p.id);
      if (!res.ok) return toast("error", res.error);
      setPhotos((x) => x.filter((y) => y.id !== p.id));
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-cafe/80">Enviar para o álbum</span>
          <select className={inputCls} value={album} onChange={(e) => setAlbum(e.target.value)}>
            <option value="">Sem álbum</option>
            {albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </label>
        <Btn onClick={() => ref.current?.click()} disabled={!!busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {busy ?? "Enviar fotos"}</Btn>
        <input ref={ref} type="file" multiple accept="image/*" className="hidden" onChange={(e) => upload(e.target.files)} />
        <p className="text-xs text-ink/50">As imagens são comprimidas automaticamente (WebP, até 2400px). Arraste para reorganizar.</p>
      </div>
      {photos.length === 0 ? <Empty>Nenhuma foto na galeria.</Empty> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((p, i) => (
            <div key={p.id} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag != null) move(drag, i); setDrag(null); }}
              className={`overflow-hidden rounded-md border border-cafe/10 bg-white ${drag === i ? "opacity-40" : ""} ${p.visible ? "" : "opacity-60"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.caption} className="aspect-[4/3] w-full cursor-grab object-cover" loading="lazy" />
              <div className="space-y-2 p-2">
                <input className={`${inputCls} text-xs`} placeholder="Legenda" defaultValue={p.caption} onBlur={(e) => e.target.value !== p.caption && update(p.id, { caption: e.target.value })} />
                <div className="flex items-center gap-1">
                  <select className={`${inputCls} py-1 text-xs`} value={p.album_id ?? ""} onChange={(e) => update(p.id, { album_id: e.target.value || null })}>
                    <option value="">Sem álbum</option>
                    {albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
                  </select>
                  <Btn size="sm" variant="ghost" onClick={() => update(p.id, { visible: !p.visible })}>{p.visible ? "Ocultar" : "Exibir"}</Btn>
                  <Btn size="sm" variant="ghost" onClick={() => remove(p)} aria-label="Excluir"><Trash2 size={14} className="text-red-700" /></Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
