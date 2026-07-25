import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const inputSchema = z.object({ productId: z.string().uuid(), favorite: z.boolean() });

export async function POST(request: Request) {
  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ ok: true, demo: true });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ ok: true, demo: true });
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });

  const result = parsed.data.favorite
    ? await supabase.from("wishlist").upsert({ user_id: data.user.id, product_id: parsed.data.productId })
    : await supabase.from("wishlist").delete().eq("user_id", data.user.id).eq("product_id", parsed.data.productId);
  if (result.error) return NextResponse.json({ error: "Favoris indisponibles." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
