import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const { count } = await (await createClient()).from("messages").select("id", { count: "exact", head: true }).eq("status", "pending");
  return (
    <>
      <Sidebar email={admin.email} pendingMessages={count ?? 0} />
      <div className="lg:pl-64 print:pl-0">
        <div className="mx-auto max-w-7xl p-4 sm:p-8">{children}</div>
      </div>
    </>
  );
}
