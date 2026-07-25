"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Play } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative min-h-[calc(100svh-108px)] overflow-hidden bg-[#061927] text-white">
      <Image
        src="/hero-landing.png"
        alt="Skieur traçant une courbe sur une piste avec les Alpes en arrière-plan"
        fill
        priority
        quality={92}
        sizes="100vw"
        className="object-cover object-[66%_center]"
      />
      <div className="hero-overlay absolute inset-0" />
      <div className="container-shell relative z-10 flex min-h-[calc(100svh-108px)] items-end pb-16 pt-28 sm:items-center sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="eyebrow text-accent">Saison 2026 · La sélection est arrivée</p>
          <h1 className="mt-5 text-balance text-[clamp(3.4rem,8vw,7.2rem)] font-semibold leading-[.88] tracking-[-.065em]">
            La montagne<br />vous attend.
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
            L’équipement premium. Le prix juste. Le conseil en plus.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="light" size="lg"><Link href="/catalogue?categories=Ski">Découvrir les skis <ArrowRight className="size-4" /></Link></Button>
            <Button asChild size="lg" className="border border-white/28 bg-white/10 text-white backdrop-blur hover:bg-white/18">
              <Link href="/promotions"><Play className="size-4 fill-current" /> Voir les promotions</Link>
            </Button>
          </div>
          <div className="mt-10 flex items-center gap-7 text-xs text-white/58">
            <span>Livraison offerte dès 100 €</span><span className="h-3 w-px bg-white/25" /><span>Retours sous 30 jours</span>
          </div>
        </motion.div>
      </div>
      <a href="#catalogue" aria-label="Découvrir la suite" className="absolute bottom-7 right-7 z-10 hidden size-12 place-items-center rounded-full border border-white/25 bg-white/10 backdrop-blur md:grid">
        <ArrowDown className="size-4" />
      </a>
    </section>
  );
}
