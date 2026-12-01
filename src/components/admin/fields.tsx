"use client";
import { Plus, Trash2 } from "lucide-react";
import { Btn, Field, inputCls, Toggle } from "./ui";
import { ImageInput, ImagesInput } from "./MediaPicker";

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "money" | "date" | "datetime" | "toggle" | "select" | "color" | "image" | "images" | "lines" | "schedule" | "nullableNumber";
  options?: { value: string; label: string }[];
  hint?: string;
  required?: boolean;
  full?: boolean;
  rows?: number;
  placeholder?: string;
};

const SP_OFFSET = "-03:00";
export function isoToLocal(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("sv-SE", { timeZone: "America/Sao_Paulo" }).slice(0, 16).replace(" ", "T");
}
export function localToIso(v: string) {
  return v ? `${v}:00${SP_OFFSET}` : null;
}

export function FieldInput({ def, value, onChange }: { def: FieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const common = { id: def.name, required: def.required, placeholder: def.placeholder };
  switch (def.type) {
    case "textarea":
      return <textarea {...common} className={inputCls} rows={def.rows ?? 4} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return <input {...common} type="number" className={inputCls} value={(value as number) ?? 0} onChange={(e) => onChange(Number(e.target.value))} />;
    case "nullableNumber":
      return <input {...common} type="number" min={0} className={inputCls} value={value == null ? "" : (value as number)} placeholder="Ilimitado"
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />;
    case "money":
      return (
        <div className="flex items-center gap-2"><span className="text-sm text-ink/60">R$</span>
          <input {...common} type="number" step="0.01" min="0" className={inputCls} value={value == null ? "" : ((value as number) / 100).toFixed(2)}
            onChange={(e) => onChange(Math.round(parseFloat(e.target.value || "0") * 100))} />
        </div>
      );
    case "date":
      return <input {...common} type="date" className={inputCls} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || null)} />;
    case "datetime":
      return <input {...common} type="datetime-local" className={inputCls} value={isoToLocal(value as string)} onChange={(e) => onChange(localToIso(e.target.value))} />;
    case "toggle":
      return <div className="pt-1"><Toggle checked={Boolean(value)} onChange={onChange} /></div>;
    case "select":
      return (
        <select {...common} className={inputCls} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
          {def.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case "color":
      return (
        <div className="flex items-center gap-2">
          <input type="color" value={(value as string) || "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="h-9 w-12 cursor-pointer rounded border border-cafe/15" />
          <input {...common} className={inputCls} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="#CD9699" />
        </div>
      );
    case "image":
      return <ImageInput value={(value as string) ?? null} onChange={onChange} />;
    case "images":
      return <ImagesInput value={(value as string[]) ?? []} onChange={onChange} />;
    case "lines":
      return <textarea {...common} className={inputCls} rows={def.rows ?? 4} value={((value as string[]) ?? []).join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n"))} onBlur={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} />;
    case "schedule": {
      const list = (value as { time: string; title: string }[]) ?? [];
      const set = (i: number, k: "time" | "title", v: string) => onChange(list.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
      return (
        <div className="space-y-2">
          {list.map((s, i) => (
            <div key={i} className="flex gap-2">
              <input className={`${inputCls} w-24`} value={s.time} placeholder="15h00" onChange={(e) => set(i, "time", e.target.value)} />
              <input className={inputCls} value={s.title} placeholder="Momento" onChange={(e) => set(i, "title", e.target.value)} />
              <Btn type="button" variant="ghost" size="sm" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remover"><Trash2 size={14} /></Btn>
            </div>
          ))}
          <Btn type="button" variant="outline" size="sm" onClick={() => onChange([...list, { time: "", title: "" }])}><Plus size={14} /> Adicionar horário</Btn>
        </div>
      );
    }
    default:
      return <input {...common} className={inputCls} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

export function FormGrid({ fields, values, onChange }: { fields: FieldDef[]; values: Record<string, unknown>; onChange: (name: string, v: unknown) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <Field key={f.name} label={f.label + (f.required ? " *" : "")} hint={f.hint}
          className={f.full || ["textarea", "image", "images", "lines", "schedule"].includes(f.type) ? "sm:col-span-2" : ""}>
          <FieldInput def={f} value={values[f.name]} onChange={(v) => onChange(f.name, v)} />
        </Field>
      ))}
    </div>
  );
}
