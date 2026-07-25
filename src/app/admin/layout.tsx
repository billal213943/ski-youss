import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: { default: "Administration", template: "%s | Administration" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data.user) redirect("/connexion?redirect=/admin");
    const { data: profile } = await supabase.from("users").select("role,is_active").eq("id", data.user.id).single();
    if (!profile?.is_active || !["employee", "admin"].includes(profile.role)) redirect("/");
  }
  return <AdminShell>{children}</AdminShell>;
}
