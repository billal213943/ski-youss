"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Share2, MapPin, Phone, Mail } from "lucide-react";

const groups = [
  {
    title: "Explorer",
    links: [["Skis", "/catalogue?categories=Ski"], ["Chaussures", "/catalogue?categories=Chaussures"], ["Snowboard", "/catalogue?categories=Snowboard"], ["Promotions", "/promotions"]],
  },
  {
    title: "Services",
    links: [["Livraison", "/informations/livraison"], ["Retours", "/informations/retours"], ["Guide des tailles", "/guides/tailles"], ["Nous contacter", "/contact"]],
  },
  {
    title: "Votre compte",
    links: [["Connexion", "/connexion"], ["Commandes", "/compte/commandes"], ["Favoris", "/compte/wishlist"], ["Aide", "/aide"]],
  },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="border-t bg-[#061927] text-white">
      <div className="container-shell grid gap-12 py-16 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <div className="relative h-20 w-52 overflow-hidden rounded-2xl bg-white/95 p-2">
            <Image src="/logo.png" alt="Ski Discount France" fill sizes="208px" className="scale-[1.9] object-contain" />
          </div>
          <p className="mt-6 max-w-md text-sm leading-6 text-white/66">
            Une équipe de passionnés, une sélection exigeante et des prix justes pour vous accompagner du premier virage à la grande ligne.
          </p>
          <div className="mt-6 space-y-2 text-sm text-white/72">
            <p className="flex items-center gap-2"><MapPin className="size-4" /> France métropolitaine</p>
            <p className="flex items-center gap-2"><Phone className="size-4" /> 04 00 00 00 00</p>
            <p className="flex items-center gap-2"><Mail className="size-4" /> contact@ski-discount-france.com</p>
          </div>
        </div>
        <div className="grid gap-9 sm:grid-cols-3">
          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-bold">{group.title}</h3>
              <ul className="mt-5 space-y-3">
                {group.links.map(([label, href]) => (
                  <li key={label}><Link href={href} className="text-sm text-white/62 transition hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-4 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Ski Discount France. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/informations/cgv">CGV</Link>
            <Link href="/informations/confidentialite">Confidentialité</Link>
            <Link href="/informations/mentions-legales">Mentions légales</Link>
            <a href="#" aria-label="Instagram"><Camera className="size-4" /></a>
            <a href="#" aria-label="Facebook"><Share2 className="size-4" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
