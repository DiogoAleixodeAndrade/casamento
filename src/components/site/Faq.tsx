"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { Faq } from "@/lib/types";

export function FaqList({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div className="mx-auto max-w-3xl divide-y divide-cafe/15 border-y border-cafe/15">
      {items.map((f) => {
        const isOpen = open === f.id;
        return (
          <div key={f.id}>
            <button
              className="flex w-full items-center justify-between gap-6 py-6 text-left"
              onClick={() => setOpen(isOpen ? null : f.id)}
              aria-expanded={isOpen}
              aria-controls={`faq-${f.id}`}
            >
              <span>
                <span className="eyebrow block text-[0.6rem]">{f.category}</span>
                <span className="mt-1 block font-display text-2xl text-cafe">{f.question}</span>
              </span>
              <Plus strokeWidth={1} className={`shrink-0 text-gold transition-transform duration-500 ${isOpen ? "rotate-45" : ""}`} />
            </button>
            <div
              id={`faq-${f.id}`}
              className={`grid transition-all duration-500 ${isOpen ? "grid-rows-[1fr] pb-6 opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <p className="overflow-hidden whitespace-pre-line font-serif text-lg leading-relaxed text-ink/75">{f.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
