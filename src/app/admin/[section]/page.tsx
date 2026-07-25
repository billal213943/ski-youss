import { notFound } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const sections: Record<string, { title: string; description: string }> = {
  avis: { title: "Avis clients", description: "Modérez les avis issus de commandes livrées." },
  contenus: { title: "Contenus", description: "Gérez les bannières, pages légales et messages de la boutique." },
  newsletter: { title: "Newsletter", description: "Consultez les abonnés confirmés et exportez votre audience." },
  reglages: { title: "Réglages", description: "Configurez la livraison, les coordonnées et les paramètres de vente." },
};

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const config = sections[section];
  if (!config) notFound();
  return (
    <div>
      <p className="eyebrow text-accent-strong">Configuration</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">{config.title}</h1><p className="mt-2 text-sm text-muted">{config.description}</p>
      <section className="mt-8 max-w-3xl rounded-[24px] border bg-surface p-6"><h2 className="font-bold">{section === "reglages" ? "Paramètres principaux" : "Gestion"}</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label><span className="mb-2 block text-xs font-semibold">Nom affiché</span><Input defaultValue="Ski Discount France" /></label><label><span className="mb-2 block text-xs font-semibold">E-mail de contact</span><Input defaultValue="contact@ski-discount-france.com" /></label><label><span className="mb-2 block text-xs font-semibold">Seuil de livraison offerte</span><Input defaultValue="100,00 €" /></label><label><span className="mb-2 block text-xs font-semibold">Délai d’expédition</span><Input defaultValue="24 à 48 h" /></label></div><Button className="mt-6"><Save className="size-4" /> Enregistrer</Button></section>
    </div>
  );
}
