import Link from "next/link";
import { Check, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckoutSuccessPage() {
  return (
    <div className="container-shell grid min-h-[70vh] place-items-center py-16 text-center">
      <div className="max-w-xl">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-success/12 text-success"><Check className="size-9" /></div>
        <p className="eyebrow mt-8 text-accent-strong">Commande confirmée</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">À vous la montagne.</h1>
        <p className="mt-5 leading-7 text-muted">Nous préparons votre commande. Un e-mail récapitulatif et votre lien de suivi vous seront envoyés dès son départ.</p>
        <div className="mx-auto mt-7 flex max-w-sm items-center gap-3 rounded-2xl bg-surface-strong p-4 text-left text-sm"><PackageCheck className="size-5 text-accent-strong" /><div><strong>Référence SDF-260724-1049</strong><p className="mt-0.5 text-xs text-muted">Expédition estimée sous 24 à 48 h</p></div></div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Button asChild><Link href="/compte/commandes">Suivre ma commande</Link></Button><Button asChild variant="outline"><Link href="/catalogue">Continuer mes achats</Link></Button></div>
      </div>
    </div>
  );
}
