import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  Headphones,
  Quote,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { Hero } from "@/components/home/hero";
import { ProductRow } from "@/components/product/product-row";
import { NewsletterForm } from "@/components/newsletter-form";
import { Badge } from "@/components/ui/badge";
import { categories } from "@/lib/demo-data";

const categoryImages = [
  "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=900&q=85",
  "/hero-landing.png",
  "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=900&q=85",
];

const benefits = [
  { icon: Truck, title: "Expédition rapide", text: "Préparé avec soin sous 24 à 48 h dans notre atelier." },
  { icon: CreditCard, title: "Paiement sécurisé", text: "Transactions protégées et paiement en plusieurs fois." },
  { icon: ShieldCheck, title: "Matériel garanti", text: "Chaque produit est contrôlé avant son départ." },
  { icon: Headphones, title: "Conseils de passionnés", text: "Une vraie équipe pour vous aider à faire le bon choix." },
];

const testimonials = [
  { name: "Élodie R.", city: "Annecy", text: "Des conseils précis, une livraison très rapide et mes skis étaient parfaitement préparés. Une expérience impeccable.", product: "Rossignol Experience 82" },
  { name: "Martin L.", city: "Lyon", text: "Le niveau de service d’une boutique spécialisée avec des prix vraiment intéressants. Je recommande sans hésiter.", product: "Atomic Redster Q7" },
  { name: "Sophie D.", city: "Grenoble", text: "Le guide des tailles m’a beaucoup aidée et l’équipe a confirmé mon choix par téléphone. Tout était simple.", product: "Head Edge 110" },
];

export default function HomePage() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "SportingGoodsStore",
    name: "Ski Discount France",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    logo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/logo.png`,
    areaServed: "FR",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <Hero />

      <section id="catalogue" className="section-space pb-0">
        <div className="container-shell">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-accent-strong">Choisir son terrain</p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-.04em] sm:text-5xl">
              Tout pour vivre la montagne.
            </h2>
            <p className="mt-4 text-muted">Du premier virage à la ligne engagée, trouvez l’équipement adapté à votre pratique.</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-5">
            {categories.map((category, index) => (
              <Link
                key={category}
                href={`/catalogue?categories=${encodeURIComponent(category)}`}
                className={`group relative overflow-hidden rounded-[26px] ${index === 0 ? "col-span-2 aspect-[2/1] md:col-span-1 md:aspect-[3/4]" : "aspect-[3/4]"}`}
              >
                <Image src={categoryImages[index]} alt="" fill sizes="(max-width: 768px) 50vw, 20vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#03131f]/88 via-[#03131f]/5 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                  <span className="text-lg font-semibold">{category}</span>
                  <span className="grid size-9 place-items-center rounded-full border border-white/30 bg-white/10 backdrop-blur transition group-hover:bg-white group-hover:text-[#061927]">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ProductRow eyebrow="Dernières arrivées" title="Nouveau sur les pistes." mode="new" />

      <section className="bg-[#071d2d] py-6 text-white">
        <div className="container-shell grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="flex items-start gap-4 px-2 py-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10"><benefit.icon className="size-5 text-accent" /></div>
              <div><h3 className="text-sm font-bold">{benefit.title}</h3><p className="mt-1 text-xs leading-5 text-white/58">{benefit.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <ProductRow eyebrow="Prix givrés" title="Les bonnes affaires du moment." mode="promo" />

      <section className="section-space overflow-hidden bg-surface-strong">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-2">
          <div className="relative min-h-[460px] overflow-hidden rounded-[32px]">
            <Image src="/hero-landing.png" alt="Skieur en montagne" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-[68%_center]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#03131f]/60 to-transparent" />
            <Badge tone="new" className="absolute left-5 top-5">Notre engagement</Badge>
          </div>
          <div className="lg:px-8">
            <p className="eyebrow text-accent-strong">Bien plus qu’un prix</p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-[-.045em] sm:text-5xl">
              Le bon matériel, au bon moment, pour vous.
            </h2>
            <p className="mt-6 text-base leading-7 text-muted">
              Nous sélectionnons des références reconnues, contrôlons chaque produit et vous donnons les informations vraiment utiles pour choisir sans douter.
            </p>
            <div className="mt-8 space-y-4">
              {["Sélection rigoureuse de marques reconnues", "Produits neufs, tests et occasions contrôlées", "Conseils adaptés à votre niveau et votre pratique"].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm font-semibold"><BadgeCheck className="size-5 text-success" />{item}</div>
              ))}
            </div>
            <Link href="/a-propos" className="mt-9 inline-flex items-center gap-2 text-sm font-bold hover:underline">Découvrir notre histoire <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><p className="eyebrow text-accent-strong">Ils sont déjà équipés</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-5xl">La confiance se mérite.</h2></div>
            <div className="flex items-center gap-2"><div className="flex">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className="size-4 fill-warning text-warning" />)}</div><span className="text-sm font-semibold">4,8/5</span><span className="text-sm text-muted">sur 426 avis</span></div>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article key={testimonial.name} className="rounded-[26px] border bg-surface p-7 shadow-[0_15px_45px_rgba(4,28,47,.05)]">
                <Quote className="size-8 text-accent" />
                <p className="mt-6 leading-7">“{testimonial.text}”</p>
                <div className="mt-7 flex items-end justify-between border-t pt-5"><div><p className="text-sm font-bold">{testimonial.name}</p><p className="text-xs text-muted">{testimonial.city}</p></div><p className="text-right text-xs text-muted">{testimonial.product}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-10">
        <div className="container-shell overflow-hidden rounded-[34px] bg-[#0a304d] px-6 py-14 text-white sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-14">
          <div className="max-w-xl"><p className="eyebrow text-accent">Le premier sur la neige</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Les nouveautés et bons plans, sans le bruit.</h2><p className="mt-4 text-sm leading-6 text-white/65">Un e-mail utile de temps en temps. 10 € offerts sur votre première commande après confirmation.</p></div>
          <div className="mt-8 lg:mt-0"><NewsletterForm /><p className="mt-3 text-[11px] text-white/45">Désinscription en un clic. Vos données restent en France.</p></div>
        </div>
      </section>
    </>
  );
}
