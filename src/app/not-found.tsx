import Link from "next/link";
import { MountainSnow } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <div className="container-shell grid min-h-[65vh] place-items-center py-16 text-center"><div><MountainSnow className="mx-auto size-16 text-accent-strong" /><p className="eyebrow mt-6 text-muted">Erreur 404</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em]">Cette piste n’existe pas.</h1><p className="mt-4 text-muted">Revenez au domaine balisé pour continuer votre visite.</p><Button asChild className="mt-7"><Link href="/">Retour à l’accueil</Link></Button></div></div>;
}
