import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "./supabase/server";
import { mergeConfig } from "./defaults";
import { getAdmin } from "./auth";
import type { Section, SiteConfig } from "./types";

export type SiteData = { config: SiteConfig; sections: Section[]; isPreview: boolean; publishedAt: string | null };

export const getSite = cache(async (): Promise<SiteData> => {
  const supabase = await createClient();
  const store = await cookies();
  const wantsPreview = store.get("dd_preview")?.value === "1";
  if (wantsPreview && (await getAdmin())) {
    const [{ data: s }, { data: sections }] = await Promise.all([
      supabase.from("site_settings").select("draft,published_at").eq("id", 1).maybeSingle(),
      supabase.from("sections").select("*").order("sort_order"),
    ]);
    return { config: mergeConfig(s?.draft), sections: (sections ?? []) as Section[], isPreview: true, publishedAt: s?.published_at ?? null };
  }
  const { data } = await supabase.from("site_settings").select("published,published_at").eq("id", 1).maybeSingle();
  const pub = (data?.published ?? {}) as { config?: unknown; sections?: Section[] };
  return {
    config: mergeConfig(pub.config),
    sections: (pub.sections ?? []).slice().sort((a, b) => a.sort_order - b.sort_order),
    isPreview: false,
    publishedAt: data?.published_at ?? null,
  };
});

export function sectionOf(sections: Section[], key: string) {
  return sections.find((s) => s.key === key);
}
export function isVisible(sections: Section[], key: string) {
  const s = sectionOf(sections, key);
  return s ? s.visible : false;
}
