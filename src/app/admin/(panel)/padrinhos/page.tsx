import Link from "next/link";
import { Printer } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { mergeConfig } from "@/lib/defaults";
import { PageHeader, Panel } from "@/components/admin/ui";
import { CouplesManager, PalettesManager } from "@/components/admin/managers/Couples";

export default async function Page() {
  const sb = await createClient();
  const [{ data: couples }, { data: palettes }, { data: s }] = await Promise.all([
    sb.from("godparent_couples").select("*").order("sort_order"),
    sb.from("palettes").select("*").order("sort_order"),
    sb.from("site_settings").select("draft").eq("id", 1).maybeSingle(),
  ]);
  const base = mergeConfig(s?.draft).seo.siteUrl || env.siteUrl;
  return (
    <>
      <PageHeader title="Padrinhos & madrinhas" description="Casais, cores, manuais individuais e links exclusivos."
        actions={<Link href="/admin/padrinhos/imprimir" target="_blank" className="inline-flex items-center gap-2 rounded-md border border-cafe/20 bg-white px-4 py-2 text-sm text-cafe"><Printer size={16} /> Exportar todos em PDF</Link>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Casais" className="lg:col-span-2"><CouplesManager rows={couples ?? []} base={base} /></Panel>
        <Panel title="Paleta das madrinhas"><PalettesManager rows={palettes ?? []} /></Panel>
      </div>
    </>
  );
}
