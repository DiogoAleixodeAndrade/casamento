import Link from "next/link";
import { getSite } from "@/lib/data";
import { isConfigured } from "@/lib/env";
import { getAdmin } from "@/lib/auth";
import { ThemeVars } from "@/components/site/ThemeVars";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MusicToggle } from "@/components/site/MusicToggle";
import { Monogram } from "@/components/site/Monogram";
import { SetupNotice } from "@/components/site/SetupNotice";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  if (!isConfigured()) return <SetupNotice />;
  const { config, sections, isPreview } = await getSite();

  if (config.maintenance.enabled && !(await getAdmin())) {
    return (
      <>
        <ThemeVars config={config} />
        <main className="paper flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <Monogram text={config.couple.monogram} size={130} />
          <h1 className="mt-10 font-script text-6xl text-cafe">{config.couple.bride} &amp; {config.couple.groom}</h1>
          <p className="mt-6 max-w-md font-serif text-xl text-ink/70">{config.maintenance.message}</p>
        </main>
      </>
    );
  }

  const items = sections.filter((s) => s.visible && s.in_menu).map((s) => ({ key: s.key, label: s.menu_label }));
  return (
    <>
      <ThemeVars config={config} />
      {isPreview && (
        <div className="no-print fixed inset-x-0 bottom-0 z-[60] flex items-center justify-center gap-4 bg-olive py-2 text-center font-sans text-xs uppercase tracking-[0.2em] text-ivory">
          Pré-visualização do rascunho
          <Link href="/api/preview?off=1" className="underline">sair</Link>
        </div>
      )}
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ivory focus:p-3">
        Pular para o conteúdo
      </a>
      <Header items={items} monogram={config.couple.monogram} />
      <main id="conteudo" className="paper min-h-screen">{children}</main>
      <Footer config={config} />
      {config.music.enabled && <MusicToggle url={config.music.url} title={config.music.title} />}
    </>
  );
}
