"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Megaphone,
  MessageSquareText,
  Settings,
  ShoppingBag,
  Tags,
  UsersRound,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const items = [
  { label: "Vue d’ensemble", href: "/admin", icon: LayoutDashboard },
  { label: "Produits", href: "/admin/produits", icon: Boxes },
  { label: "Commandes", href: "/admin/commandes", icon: ShoppingBag },
  { label: "Catalogue & filtres", href: "/admin/catalogue", icon: Tags },
  { label: "Promotions", href: "/admin/promotions", icon: Megaphone },
  { label: "Avis", href: "/admin/avis", icon: MessageSquareText },
  { label: "Contenus", href: "/admin/contenus", icon: FileText },
  { label: "Newsletter", href: "/admin/newsletter", icon: UsersRound },
  { label: "Réglages", href: "/admin/reglages", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="hidden min-h-screen border-r bg-[#061927] p-5 text-white lg:fixed lg:inset-y-0 lg:block lg:w-[250px]">
        <Link href="/" className="flex items-center gap-3 rounded-2xl px-3 py-3"><span className="grid size-9 place-items-center rounded-xl bg-accent font-black text-[#061927]">S</span><div><p className="text-sm font-bold">Ski Discount</p><p className="text-[10px] uppercase tracking-widest text-white/45">Administration</p></div></Link>
        <nav className="mt-8 space-y-1">
          {items.map((item) => {
            const active = item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href);
            return <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/62 transition hover:bg-white/8 hover:text-white", active && "bg-white/12 text-white")}><item.icon className="size-[18px]" />{item.label}</Link>;
          })}
        </nav>
        <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/8 p-4"><p className="text-xs font-semibold">Camille Martin</p><p className="mt-1 text-[10px] text-white/45">Administrateur</p></div>
      </aside>
      <div className="lg:col-start-2">
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b bg-surface/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-2 text-xs text-muted"><span>Administration</span><ChevronRight className="size-3" /><strong className="text-foreground">{items.find((item) => item.href === pathname)?.label ?? "Gestion"}</strong></div>
          <div className="flex items-center gap-3"><ThemeToggle /><Link href="/" className="text-xs font-semibold hover:underline">Voir la boutique</Link><div className="grid size-9 place-items-center rounded-full bg-accent text-xs font-bold text-[#061927]">CM</div></div>
        </header>
        <div className="p-5 sm:p-8 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
