"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema } from "@/lib/schemas";
import type { z } from "zod";

type LoginInput = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [registerMode, setRegisterMode] = useState(false);
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function submit(values: LoginInput) {
    const response = await fetch("/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...values, mode: registerMode ? "register" : "login" }) });
    if (!response.ok) return toast.error("Connexion impossible. Vérifiez vos informations.");
    toast.success(registerMode ? "Compte créé. Vérifiez votre e-mail." : "Bienvenue dans votre espace.");
    const requestedPath = new URLSearchParams(window.location.search).get("redirect");
    router.push(requestedPath?.startsWith("/") ? requestedPath : "/compte");
  }

  return (
    <div className="container-shell grid min-h-[72vh] place-items-center py-14">
      <div className="w-full max-w-md rounded-[30px] border bg-surface p-6 card-shadow sm:p-9">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-surface-strong"><LockKeyhole className="size-5 text-accent-strong" /></div>
        <h1 className="mt-6 text-center text-3xl font-semibold tracking-[-.04em]">{registerMode ? "Créer votre compte" : "Heureux de vous revoir."}</h1>
        <p className="mt-2 text-center text-sm text-muted">{registerMode ? "Retrouvez vos commandes et sauvegardez vos favoris." : "Connectez-vous pour suivre vos commandes et vos favoris."}</p>
        <form onSubmit={form.handleSubmit(submit)} className="mt-8 space-y-5">
          <label><span className="mb-2 block text-xs font-semibold">Adresse e-mail</span><Input type="email" autoComplete="email" {...form.register("email")} />{form.formState.errors.email && <span className="mt-1 block text-xs text-danger">{form.formState.errors.email.message}</span>}</label>
          <label><span className="mb-2 block text-xs font-semibold">Mot de passe</span><div className="relative"><Input type={showPassword ? "text" : "password"} autoComplete={registerMode ? "new-password" : "current-password"} {...form.register("password")} /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Afficher le mot de passe">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>{form.formState.errors.password && <span className="mt-1 block text-xs text-danger">{form.formState.errors.password.message}</span>}</label>
          {!registerMode && <div className="text-right"><Link href="/connexion/mot-de-passe-oublie" className="text-xs font-semibold underline underline-offset-4">Mot de passe oublié ?</Link></div>}
          <Button type="submit" size="lg" className="w-full">{registerMode ? "Créer mon compte" : "Se connecter"}</Button>
        </form>
        <div className="mt-6 border-t pt-6 text-center text-sm text-muted">
          {registerMode ? "Déjà client ?" : "Première visite ?"}{" "}
          <button onClick={() => setRegisterMode((value) => !value)} className="font-bold text-foreground underline underline-offset-4">{registerMode ? "Se connecter" : "Créer un compte"}</button>
        </div>
        <p className="mt-5 text-center text-[11px] leading-5 text-muted">En continuant, vous acceptez nos CGV et notre politique de confidentialité.</p>
      </div>
    </div>
  );
}
