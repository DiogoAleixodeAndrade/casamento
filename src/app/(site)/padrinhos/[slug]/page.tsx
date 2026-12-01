import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase/admin";
import { getSite } from "@/lib/data";
import { getAdmin } from "@/lib/auth";
import { env } from "@/lib/env";
import type { Couple, Manual } from "@/lib/types";
import { ManualView } from "@/components/site/ManualView";
import { ManualActions } from "@/components/site/ManualActions";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ t?: string }> };

async function load(slug: string, token?: string) {
  const db = createServiceClient();
  const { data: couple } = await db.from("godparent_couples").select("*").eq("slug", slug).maybeSingle();
  if (!couple) return null;
  const isAdmin = Boolean(await getAdmin());
  const tokenOk = typeof token === "string" && token.length > 0 && token === couple.access_token;
  if (!isAdmin) {
    if (!couple.published) return null;
    if (couple.visibility === "link" && !tokenOk) return null;
  }
  const { data: manual } = await db.from("manuals").select("*").eq("couple_id", couple.id).maybeSingle();
  return { couple: couple as Couple, manual: manual as Manual | null };
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, { t }] = await Promise.all([params, searchParams]);
  const data = await load(slug, t);
  if (!data) return { title: "Manual dos padrinhos", robots: { index: false } };
  const title = `Manual de ${data.couple.godmother_name} & ${data.couple.godfather_name}`;
  return {
    title,
    description: "Um manual feito com carinho para nossos padrinhos.",
    robots: { index: false, follow: false },
    openGraph: { title, images: data.couple.photo_url ? [data.couple.photo_url] : undefined },
  };
}

export default async function ManualPage({ params, searchParams }: Props) {
  const [{ slug }, { t }] = await Promise.all([params, searchParams]);
  const data = await load(slug, t);
  if (!data) notFound();
  const { config } = await getSite();
  const base = config.seo.siteUrl || env.siteUrl;
  const url = `${base}/padrinhos/${data.couple.slug}${data.couple.visibility === "link" ? `?t=${data.couple.access_token}` : ""}`;
  return (
    <div className="container-x pb-28 pt-32 sm:pt-40">
      <ManualView couple={data.couple} manual={data.manual} config={config} />
      <ManualActions url={url} title={`Manual dos padrinhos — ${data.couple.godmother_name} & ${data.couple.godfather_name}`} />
    </div>
  );
}
