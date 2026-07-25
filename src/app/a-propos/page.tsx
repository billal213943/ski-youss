import Image from "next/image";
import { BadgeCheck, HeartHandshake, MountainSnow } from "lucide-react";

export default function AboutPage() {
  return (
    <div>
      <section className="container-shell grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div><p className="eyebrow text-accent-strong">Notre histoire</p><h1 className="mt-4 text-balance text-4xl font-semibold tracking-[-.055em] sm:text-7xl">La montagne n’est pas qu’un décor.</h1><p className="mt-6 max-w-xl text-base leading-8 text-muted">Ski Discount France rassemble une équipe de passionnés qui sélectionne, contrôle et prépare chaque équipement avec le même niveau d’exigence que pour sa propre saison.</p></div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[32px]"><Image src="/hero-landing.png" alt="Skieur dans les Alpes" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" /></div>
      </section>
      <section className="bg-surface-strong py-16"><div className="container-shell grid gap-4 md:grid-cols-3">{[{ icon: MountainSnow, title: "Expertise terrain", text: "Des conseils issus d’une pratique réelle." }, { icon: BadgeCheck, title: "Sélection exigeante", text: "Des marques fiables et des produits contrôlés." }, { icon: HeartHandshake, title: "Relation durable", text: "Un service qui continue après la commande." }].map((item) => <article key={item.title} className="rounded-[24px] bg-surface p-6"><item.icon className="size-5 text-accent-strong" /><h2 className="mt-5 font-bold">{item.title}</h2><p className="mt-2 text-sm text-muted">{item.text}</p></article>)}</div></section>
    </div>
  );
}
