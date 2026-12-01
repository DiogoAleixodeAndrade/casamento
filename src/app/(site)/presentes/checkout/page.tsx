import { createServiceClient } from "@/lib/supabase/admin";
import { PageHero } from "@/components/site/PageHero";
import { Checkout } from "@/components/store/Checkout";

export const metadata = { title: "Finalizar presente", robots: { index: false } };

export default async function CheckoutPage() {
  const { data } = await createServiceClient().from("payment_settings").select("pix_enabled,card_enabled,pix_key").eq("id", 1).maybeSingle();
  const pix = Boolean(data?.pix_enabled && data?.pix_key);
  const card = Boolean(data?.card_enabled);
  return (
    <>
      <PageHero eyebrow="Checkout" title="Finalizar presente" />
      <div className="container-x pb-32">
        {pix || card ? <Checkout pixEnabled={pix} cardEnabled={card} /> : (
          <p className="text-center font-serif text-xl italic text-ink/70">Os pagamentos ainda não foram configurados pelos noivos.</p>
        )}
      </div>
    </>
  );
}
