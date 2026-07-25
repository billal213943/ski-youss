import Link from "next/link";
import { ArrowRight, Heart, MapPin, Package, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const cards = [
  { icon: Package, title: "Mes commandes", text: "Suivre, consulter ou télécharger une facture.", href: "/compte/commandes", meta: "3 commandes" },
  { icon: Heart, title: "Mes favoris", text: "Retrouver les produits enregistrés.", href: "/compte/wishlist", meta: "4 articles" },
  { icon: MapPin, title: "Mes adresses", text: "Gérer vos adresses de livraison.", href: "/compte/adresses", meta: "1 adresse" },
  { icon: UserRound, title: "Mes informations", text: "Coordonnées, mot de passe et préférences.", href: "/compte/profil", meta: "Compte vérifié" },
];

export default function AccountPage() {
  return (
    <div className="container-shell py-12 sm:py-16">
      <p className="eyebrow text-accent-strong">Votre espace</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Bonjour Camille.</h1>
      <div className="mt-10 rounded-[26px] bg-[#0a304d] p-6 text-white sm:flex sm:items-center sm:justify-between">
        <div><Badge tone="new">En préparation</Badge><h2 className="mt-4 text-xl font-bold">Commande SDF-260724-1048</h2><p className="mt-1 text-sm text-white/62">Livraison estimée entre le 26 et le 28 juillet.</p></div>
        <Link href="/compte/commandes" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold sm:mt-0">Voir le suivi <ArrowRight className="size-4" /></Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Link key={card.title} href={card.href} className="group rounded-[26px] border bg-surface p-6 transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-start justify-between"><div className="grid size-11 place-items-center rounded-2xl bg-surface-strong"><card.icon className="size-5 text-accent-strong" /></div><ArrowRight className="size-4 text-muted transition group-hover:translate-x-1" /></div>
            <h2 className="mt-6 text-lg font-bold">{card.title}</h2><p className="mt-1 text-sm text-muted">{card.text}</p><p className="mt-5 text-xs font-semibold">{card.meta}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
