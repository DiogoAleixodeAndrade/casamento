"use client";
import { Download, Share2 } from "lucide-react";
import { whatsappShare } from "@/lib/format";

export function ManualActions({ url, title }: { url: string; title: string }) {
  async function share() {
    const text = `${title}\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* cancelado */
      }
    }
    window.open(whatsappShare(text), "_blank", "noopener");
  }
  return (
    <div className="no-print mt-14 flex flex-col justify-center gap-3 sm:flex-row">
      <button onClick={() => window.print()} className="btn-solid"><Download size={14} /> Salvar em PDF</button>
      <button onClick={share} className="btn-line"><Share2 size={14} /> Compartilhar</button>
    </div>
  );
}
