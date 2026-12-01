import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/admin";
import { looksLikeBot, rateLimit } from "@/lib/security";
import { fail, ok, parseBody } from "@/lib/http";
import { getSite } from "@/lib/data";

const schema = z.object({
  token: z.string().min(10).max(64),
  guests: z.array(z.object({
    id: z.string().uuid(),
    name: z.string().trim().max(100).optional(),
    attending: z.boolean(),
    dietary: z.string().trim().max(200).optional().default(""),
  })).min(1).max(30),
  message: z.string().trim().max(800).optional().default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "É preciso concordar com o uso dos dados para o evento." }) }),
  website: z.string().optional(),
  startedAt: z.number().optional(),
});

export async function POST(req: Request) {
  if (!(await rateLimit("rsvp-submit", 15, 600))) return fail("Muitas tentativas. Aguarde alguns minutos.", 429);
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const body = parsed.data;
  if (looksLikeBot(body)) return ok();

  const { config } = await getSite();
  if (config.rsvp.deadline && Date.now() > new Date(config.rsvp.deadline).getTime()) {
    return fail("O prazo para confirmação foi encerrado. Fale diretamente com os noivos.", 403);
  }

  const db = createServiceClient();
  const { data: group } = await db.from("guest_groups").select("*").eq("token", body.token).maybeSingle();
  if (!group) return fail("Convite não encontrado.", 404);
  const { data: guests } = await db.from("guests").select("*").eq("group_id", group.id);
  const byId = new Map((guests ?? []).map((g) => [g.id, g]));

  // Somente pessoas já cadastradas no convite podem ser confirmadas.
  for (const g of body.guests) {
    const row = byId.get(g.id);
    if (!row) return fail("Este convite não permite adicionar pessoas.", 403);
    if (row.is_child && !group.children_allowed && g.attending) return fail("Crianças não estão autorizadas neste convite.", 403);
    if (row.is_companion && g.attending && !(g.name && g.name.length >= 2)) return fail("Informe o nome do acompanhante.", 400);
  }
  const attending = body.guests.filter((g) => g.attending).length;
  if (attending > group.max_people) return fail(`Este convite permite até ${group.max_people} pessoa(s).`, 403);

  const now = new Date().toISOString();
  for (const g of body.guests) {
    const row = byId.get(g.id)!;
    const { error } = await db.from("guests").update({
      attending: g.attending,
      dietary: g.attending ? g.dietary : "",
      name: row.is_companion ? (g.attending ? g.name ?? "" : "") : row.name,
      responded_at: now,
    }).eq("id", g.id).eq("group_id", group.id);
    if (error) return fail("Não foi possível salvar. Tente novamente.", 500);
  }
  await db.from("guest_groups").update({ responded_at: now, message: body.message }).eq("id", group.id);
  await db.from("rsvp_responses").insert({ group_id: group.id, payload: { guests: body.guests, message: body.message } });
  await db.from("activity_log").insert({
    kind: "rsvp",
    text: `${group.name}: ${attending > 0 ? `${attending} presença(s) confirmada(s)` : "não poderá comparecer"}`,
    ref: group.id,
  });
  return ok({ attending, message: attending > 0 ? config.rsvp.messageYes : config.rsvp.messageNo });
}
