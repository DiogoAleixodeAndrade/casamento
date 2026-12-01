import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdmin } from "@/lib/auth";
import { isConfigured } from "@/lib/env";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (!isConfigured()) return <p className="p-10 text-center">Configure as variáveis do Supabase (veja o README).</p>;
  if (await getAdmin()) redirect("/admin");
  const { data: { user } } = await (await createClient()).auth.getUser();
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <p className="text-center font-script text-5xl text-cafe">D&amp;D Studio</p>
        <p className="mt-1 text-center text-xs uppercase tracking-[0.24em] text-cafe/60">Painel dos noivos</p>
        <div className="mt-8 rounded-md border border-cafe/10 bg-white p-6">
          <LoginForm signedInWithoutAccess={user?.email ?? null} />
        </div>
      </div>
    </main>
  );
}
