import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const TABLES = ["site_settings", "payment_settings", "sections", "events", "timeline_items", "palettes", "godparent_couples", "manuals",
  "guest_groups", "guests", "rsvp_responses", "gift_categories", "gifts", "orders", "order_items", "payments", "albums", "photos",
  "media", "messages", "faqs", "admins", "activity_log"];

/** Exporta todos os dados (JSON) para backup. Acesso restrito a administradores (RLS). */
export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const sb = await createClient();
  const out: Record<string, unknown> = { exported_at: new Date().toISOString(), version: 1 };
  for (const t of TABLES) {
    const { data, error } = await sb.from(t).select("*").limit(50000);
    out[t] = error ? { error: error.message } : data;
  }
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="backup-casamento-${new Date().toISOString().slice(0, 10)}.json"`,
      "cache-control": "no-store",
    },
  });
}
