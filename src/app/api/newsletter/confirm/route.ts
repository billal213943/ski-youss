import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  if (!token) return NextResponse.redirect(new URL("/?newsletter=invalid", request.url));
  const supabase = createSupabaseAdminClient();
  if (supabase) {
    await supabase.from("newsletter").update({ status: "confirmed", confirmed_at: new Date().toISOString() }).eq("confirmation_token", token);
  }
  return NextResponse.redirect(new URL("/?newsletter=confirmed", request.url));
}
