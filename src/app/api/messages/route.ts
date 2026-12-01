import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/admin";
import { clientIp, hashIp, looksLikeBot, rateLimit } from "@/lib/security";
import { fail, ok, parseBody } from "@/lib/http";

const schema = z.object({
  author: z.string().trim().min(2, "Informe seu nome.").max(80),
  body: z.string().trim().min(2, "Escreva sua mensagem.").max(1200, "Mensagem muito longa."),
  consent: z.literal(true, { errorMap: () => ({ message: "Marque a autorização para publicar." }) }),
  website: z.string().optional().nullable(),
  startedAt: z.number().optional(),
});

const LINKS = /(https?:\/\/|www\.)/i;

export async function POST(req: Request) {
  if (!(await rateLimit("messages", 4, 600))) return fail("Você já enviou recados recentemente. Tente mais tarde.", 429);
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const { author, body, website, startedAt } = parsed.data;
  if (looksLikeBot({ website, startedAt })) return ok();
  if (LINKS.test(body)) return fail("Links não são permitidos nos recados.");
  const { error } = await createServiceClient().from("messages").insert({
    author, body, status: "pending", ip_hash: hashIp(await clientIp()),
  });
  if (error) return fail("Não foi possível enviar agora.", 500);
  return ok();
}
