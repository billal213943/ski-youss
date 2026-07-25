import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.INITIAL_ADMIN_EMAIL;

if (!url || !serviceKey || !email) {
  throw new Error("NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY et INITIAL_ADMIN_EMAIL sont requis.");
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const { data: users, error: listError } = await supabase.auth.admin.listUsers();
if (listError) throw listError;
const user = users.users.find((candidate) => candidate.email?.toLowerCase() === email.toLowerCase());
if (!user) throw new Error("Créez d’abord ce compte via Supabase Auth.");

const { error } = await supabase.from("users").update({ role: "admin" }).eq("id", user.id);
if (error) throw error;
console.log(`Le compte ${email} est maintenant administrateur.`);
