import { notFound } from "next/navigation";

const pages: Record<string, { title: string; intro: string }> = {
  livraison: { title: "Livraison", intro: "Livraison en France métropolitaine, offerte dès 100 €. Les délais et transporteurs sont affichés avant paiement." },
  retours: { title: "Retours", intro: "Vous disposez de 30 jours pour demander un retour, sous réserve que le produit soit complet et non utilisé." },
  cgv: { title: "Conditions générales de vente", intro: "Contenu provisoire à faire valider et compléter par l’administrateur avant l’ouverture publique." },
  confidentialite: { title: "Politique de confidentialité", intro: "Contenu provisoire : finalités, durées de conservation et droits RGPD seront administrables depuis le dashboard." },
  "mentions-legales": { title: "Mentions légales", intro: "Coordonnées de l’entreprise, hébergeur et directeur de publication à compléter avant mise en production." },
};

export default async function InformationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  return <article className="container-shell max-w-4xl py-14 sm:py-20"><p className="eyebrow text-accent-strong">Informations</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">{page.title}</h1><p className="mt-8 rounded-[24px] border bg-surface p-6 leading-8 text-muted">{page.intro}</p><div className="prose mt-10 max-w-none text-muted"><h2 className="text-foreground">Une information claire</h2><p>Cette page est reliée aux contenus administrables. Les informations définitives seront publiées après validation juridique et commerciale.</p></div></article>;
}
