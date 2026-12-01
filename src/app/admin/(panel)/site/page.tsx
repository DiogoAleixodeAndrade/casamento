import { createClient } from "@/lib/supabase/server";
import { mergeConfig } from "@/lib/defaults";
import type { Section } from "@/lib/types";
import { SiteEditor } from "@/components/admin/managers/SiteEditor";

export default async function Page() {
  const sb = await createClient();
  const [{ data: s }, { data: sections }] = await Promise.all([
    sb.from("site_settings").select("draft,published_at,updated_at").eq("id", 1).maybeSingle(),
    sb.from("sections").select("*").order("sort_order"),
  ]);
  return <SiteEditor initial={mergeConfig(s?.draft)} sections={(sections ?? []) as Section[]} publishedAt={s?.published_at ?? null} updatedAt={s?.updated_at ?? null} />;
}
