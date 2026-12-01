import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/admin";
import { getSite } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import type { Guest } from "@/lib/types";
import { PageHero } from "@/components/site/PageHero";
import { RsvpForm } from "@/components/rsvp/RsvpForm";

export const metadata = { title: "Confirmar presença", robots: { index: false } };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9]{10,64}$/.test(token)) notFound();
  const db = createServiceClient();
  const { data: group } = await db.from("guest_groups").select("*").eq("token", token).maybeSingle();
  if (!group) notFound();
  const { data: guests } = await db.from("guests").select("*").eq("group_id", group.id).order("sort_order");
  const { config } = await getSite();
  const closed = Boolean(config.rsvp.deadline) && Date.now() > new Date(config.rsvp.deadline).getTime();
  return (
    <>
      <PageHero eyebrow="Convite" title="Você é muito especial para nós" intro={config.rsvp.intro} />
      <div className="container-x pb-32">
        {config.rsvp.deadline && !closed && (
          <p className="mb-10 text-center font-serif text-lg italic text-gold">Você pode alterar sua resposta até {fmtDate(config.rsvp.deadline)}</p>
        )}
        <RsvpForm token={token} groupName={group.name} guests={(guests ?? []) as Guest[]} maxPeople={group.max_people}
          childrenAllowed={group.children_allowed} closed={closed} initialMessage={group.message ?? ""} />
      </div>
    </>
  );
}
