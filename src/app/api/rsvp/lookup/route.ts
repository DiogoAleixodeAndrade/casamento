import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/security";
import { fail, ok, parseBody } from "@/lib/http";

const schema = z.object({ query: z.string().trim().min(3, "Digite pelo menos 3 letras ou seu código.").max(80) });

export async function POST(req: Request) {
  if (!(await rateLimit("rsvp-lookup", 25, 600))) return fail("Muitas tentativas. Aguarde alguns minutos.", 429);
  const parsed = await parseBody(req, schema);
  if ("error" in parsed) return parsed.error;
  const { data, error } = await createServiceClient().rpc("find_invites", { p_query: parsed.data.query });
  if (error) return fail("Não foi possível buscar agora.", 500);
  return ok({ results: data ?? [] });
}
