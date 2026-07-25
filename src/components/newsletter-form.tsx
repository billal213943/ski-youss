"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) {
      toast.error("Saisissez une adresse e-mail valide.");
      return;
    }
    const response = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, consent: true }) });
    if (!response.ok) {
      toast.error("Impossible de vous inscrire pour le moment.");
      return;
    }
    setSent(true);
    toast.success("Vérifiez votre boîte e-mail pour confirmer.");
  }

  if (sent) {
    return <div className="flex items-center justify-center gap-2 rounded-2xl bg-white/12 px-5 py-4 text-sm font-semibold text-white"><Check className="size-5 text-accent" /> Un e-mail de confirmation vient de partir.</div>;
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
      <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="votre@email.fr" aria-label="Adresse e-mail" className="h-13 border-white/20 bg-white/10 text-white placeholder:text-white/50 sm:min-w-80" />
      <Button variant="accent" size="lg" type="submit">Je m’inscris <ArrowRight className="size-4" /></Button>
    </form>
  );
}
