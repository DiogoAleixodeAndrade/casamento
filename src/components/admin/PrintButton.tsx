"use client";
import { Printer } from "lucide-react";

export function PrintButton({ label = "Salvar todos em PDF" }: { label?: string }) {
  return (
    <div className="no-print mb-8 flex justify-end">
      <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-md bg-cafe px-4 py-2 text-sm text-ivory"><Printer size={16} /> {label}</button>
    </div>
  );
}
