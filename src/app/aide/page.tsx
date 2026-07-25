"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

const questions = [
  ["Quand ma commande sera-t-elle expédiée ?", "Les commandes en stock sont généralement préparées sous 24 à 48 heures ouvrées."],
  ["Puis-je retourner un produit ?", "Oui, vous disposez de 30 jours pour demander un retour selon les conditions indiquées sur la page Retours."],
  ["Les fixations sont-elles réglées avant l’envoi ?", "Lorsqu’elles sont incluses, leur préparation dépend des informations techniques nécessaires et des règles de sécurité applicables."],
  ["Comment choisir la longueur de mes skis ?", "Consultez notre guide puis contactez l’équipe en cas d’hésitation entre deux longueurs."],
];

export default function HelpPage() {
  return <div className="container-shell max-w-4xl py-14 sm:py-20"><p className="eyebrow text-accent-strong">Centre d’aide</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Une réponse sans détour.</h1><Accordion.Root type="single" collapsible className="mt-10 divide-y rounded-[26px] border bg-surface px-6">{questions.map(([question, answer]) => <Accordion.Item key={question} value={question}><Accordion.Header><Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-6 text-left font-bold">{question}<ChevronDown className="size-4 shrink-0 transition group-data-[state=open]:rotate-180" /></Accordion.Trigger></Accordion.Header><Accordion.Content className="pb-6 pr-8 text-sm leading-6 text-muted">{answer}</Accordion.Content></Accordion.Item>)}</Accordion.Root></div>;
}
