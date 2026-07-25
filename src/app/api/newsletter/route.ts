import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getResend } from "@/lib/resend";

export async function POST(request: Request) {
  const parsed = newsletterSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Adresse invalide." }, { status: 400 });

  const token = crypto.randomUUID();
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    const { error } = await supabase.from("newsletter").upsert(
      { email: parsed.data.email.toLowerCase(), status: "pending", confirmation_token: token, consented_at: new Date().toISOString() },
      { onConflict: "email" },
    );
    if (error) return NextResponse.json({ error: "Inscription indisponible." }, { status: 500 });
  }

  const resend = getResend();
  if (resend) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Ski Discount France <onboarding@resend.dev>",
      to: parsed.data.email,
      subject: "Confirmez votre inscription",
      html: `<div style="font-family:Arial,sans-serif;color:#061927"><h1>Bienvenue en montagne.</h1><p>Confirmez votre inscription à la newsletter Ski Discount France.</p><p><a href="${siteUrl}/api/newsletter/confirm?token=${token}" style="display:inline-block;background:#0a304d;color:white;padding:12px 20px;border-radius:999px;text-decoration:none">Confirmer mon inscription</a></p></div>`,
    });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
