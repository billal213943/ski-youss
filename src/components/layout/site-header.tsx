"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, UserRound } from "lucide-react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SearchCommand } from "@/components/search-command";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Skis", href: "/catalogue?categories=Ski" },
  { label: "Chaussures", href: "/catalogue?categories=Chaussures" },
  { label: "Snowboard", href: "/catalogue?categories=Snowboard" },
  { label: "Textile", href: "/catalogue?categories=Textile" },
  { label: "Accessoires", href: "/catalogue?categories=Accessoires" },
  { label: "Promotions", href: "/promotions", accent: true },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <div className="bg-[#061927] py-2 text-center text-[11px] font-medium tracking-wide text-white">
        Livraison offerte dès 100 € en France métropolitaine
      </div>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-all duration-300",
          scrolled ? "border-border bg-surface/92 shadow-sm backdrop-blur-xl" : "border-transparent bg-surface/88 backdrop-blur-lg",
        )}
      >
        <div className="container-shell flex h-[76px] items-center justify-between gap-5">
          <div className="flex items-center gap-3 lg:hidden">
            <Sheet>
              <SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Ouvrir le menu"><Menu className="size-5" /></Button></SheetTrigger>
              <SheetContent side="left" title="Menu">
                <nav className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <Link key={item.label} href={item.href} className={cn("rounded-xl px-4 py-3 text-lg font-semibold hover:bg-surface-strong", item.accent && "text-danger")}>
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto border-t pt-5">
                  <Link href="/connexion" className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-surface-strong"><UserRound className="size-5" /> Mon compte</Link>
                  <Link href="/compte/wishlist" className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-surface-strong"><Heart className="size-5" /> Mes favoris</Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <Link href="/" className="relative block h-14 w-[148px] shrink-0 overflow-hidden" aria-label="Ski Discount France, accueil">
            <Image src="/logo.png" alt="Ski Discount France" fill priority sizes="148px" className="scale-[2.05] object-contain" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
            {navItems.map((item) => (
              <Link key={item.label} href={item.href} className={cn("rounded-full px-3 py-2 text-[13px] font-semibold transition hover:bg-surface-strong xl:px-4", item.accent && "text-danger")}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5">
            <SearchCommand />
            <ThemeToggle />
            <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex"><Link href="/compte/wishlist" aria-label="Favoris"><Heart className="size-[19px]" /></Link></Button>
            <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex"><Link href="/connexion" aria-label="Compte"><UserRound className="size-[19px]" /></Link></Button>
            <CartDrawer />
          </div>
        </div>
      </header>
    </>
  );
}
