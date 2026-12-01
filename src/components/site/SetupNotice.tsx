export function SetupNotice() {
  return (
    <main className="paper flex min-h-screen items-center justify-center p-8">
      <div className="max-w-xl text-center">
        <p className="eyebrow">Configuração pendente</p>
        <h1 className="mt-4 text-5xl text-cafe">Quase lá</h1>
        <p className="mt-6 font-serif text-xl text-ink/70">
          Defina <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> e{" "}
          <code>SUPABASE_SERVICE_ROLE_KEY</code> no arquivo <code>.env.local</code> (ou nas variáveis da Vercel) e
          execute as migrations descritas no README.
        </p>
      </div>
    </main>
  );
}
