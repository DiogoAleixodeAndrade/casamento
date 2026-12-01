// Cria o primeiro administrador (proprietário) do painel.
// Uso: node --env-file=.env.local scripts/create-admin.mjs email@exemplo.com "SenhaForte123" "Nome"
import { createClient } from "@supabase/supabase-js";

const [email, password, name = ""] = process.argv.slice(2);
if (!email || !password) {
  console.error('Uso: node --env-file=.env.local scripts/create-admin.mjs <email> <senha> ["Nome"]');
  process.exit(1);
}
if (password.length < 10) {
  console.error("Use uma senha com pelo menos 10 caracteres.");
  process.exit(1);
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (ex.: --env-file=.env.local).");
  process.exit(1);
}
const sb = createClient(url, key, { auth: { persistSession: false } });

let userId;
const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  if (!/already/i.test(error.message)) throw error;
  const { data: list } = await sb.auth.admin.listUsers({ perPage: 1000 });
  userId = list.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
  console.log("Usuário já existia; promovendo a administrador.");
} else userId = data.user.id;

const { error: e2 } = await sb.from("admins").upsert({ user_id: userId, email: email.toLowerCase(), name, role: "owner" });
if (e2) throw e2;
console.log(`✔ ${email} agora é proprietário do painel. Acesse /admin/login`);
