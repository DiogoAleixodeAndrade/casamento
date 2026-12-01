import { getSite } from "@/lib/data";
import { PageHero } from "@/components/site/PageHero";

export const metadata = { title: "Privacidade" };

export default async function PrivacyPage() {
  const { config } = await getSite();
  return (
    <>
      <PageHero eyebrow="LGPD" title="Privacidade" />
      <div className="container-x max-w-3xl pb-28">
        <div className="whitespace-pre-line font-serif text-xl leading-relaxed text-ink/80">{config.privacy.text}</div>
        <p className="mt-10 font-serif text-lg text-ink/70">
          Pagamentos por cartão são processados no ambiente da InfinitePay; nenhum dado de cartão é armazenado neste site.
          Pagamentos via Pix são feitos diretamente no app do seu banco.
        </p>
      </div>
    </>
  );
}
