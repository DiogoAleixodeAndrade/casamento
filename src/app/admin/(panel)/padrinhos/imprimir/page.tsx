import { createClient } from "@/lib/supabase/server";
import { mergeConfig } from "@/lib/defaults";
import type { Couple, Manual } from "@/lib/types";
import { ManualView } from "@/components/site/ManualView";
import { ThemeVars } from "@/components/site/ThemeVars";
import { PrintButton } from "@/components/admin/PrintButton";

export default async function Page() {
  const sb = await createClient();
  const [{ data: couples }, { data: manuals }, { data: s }] = await Promise.all([
    sb.from("godparent_couples").select("*").order("sort_order"),
    sb.from("manuals").select("*"),
    sb.from("site_settings").select("draft").eq("id", 1).maybeSingle(),
  ]);
  const config = mergeConfig(s?.draft);
  const byCouple = new Map((manuals ?? []).map((m) => [m.couple_id, m as Manual]));
  return (
    <div className="paper -m-4 p-6 sm:-m-8 sm:p-10">
      <ThemeVars config={config} />
      <PrintButton />
      {(couples ?? []).map((c, i) => (
        <div key={c.id} className={i > 0 ? "print-break mt-24 border-t border-cafe/10 pt-16" : ""}>
          <ManualView couple={c as Couple} manual={byCouple.get(c.id) ?? null} config={config} />
        </div>
      ))}
    </div>
  );
}
