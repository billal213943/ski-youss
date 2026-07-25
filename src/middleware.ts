import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (request.nextUrl.pathname.startsWith("/admin")) {
    if (!user) return NextResponse.redirect(new URL("/connexion?returnTo=/admin", request.url));
    const { data: profile } = await supabase.from("users").select("role,is_active").eq("id", user.id).single();
    if (!profile?.is_active || !["employee", "admin"].includes(profile.role)) {
      return NextResponse.redirect(new URL("/compte?error=forbidden", request.url));
    }
  }
  if (request.nextUrl.pathname.startsWith("/compte") && !user) {
    return NextResponse.redirect(new URL(`/connexion?returnTo=${encodeURIComponent(request.nextUrl.pathname)}`, request.url));
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/compte/:path*"],
};
