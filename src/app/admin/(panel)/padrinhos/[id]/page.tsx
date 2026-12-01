import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { mergeConfig } from "@/lib/defaults";
import type { Couple, Manual, Palette } from "@/lib/types";
import { ManualEditor } from "@/components/admin/managers/ManualEditor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await createClient();
  const [{ data: couple }, { data: manual }, { data: palettes }, { data: s }] = await Promise.all([
    sb.from("godparent_couples").select("*").eq("id", id).maybeSingle(),
    sb.from("manuals").select("*").eq("couple_id", id).maybeSingle(),
    sb.from("palettes").select("*").order("sort_order"),
    sb.from("site_settings").select("draft").eq("id", 1).maybeSingle(),
  ]);
  if (!couple) notFound();
  const config = mergeConfig(s?.draft);
  return <ManualEditor couple={couple as Couple} manual={manual as Manual | null} palettes={(palettes ?? []) as Palette[]} config={config} base={config.seo.siteUrl || env.siteUrl} />;
}
