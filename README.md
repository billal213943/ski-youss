# Ski Discount France

Boutique e-commerce Next.js 15 pour le catalogue Ski Discount France. Le projet comprend la vitrine, le catalogue filtrable, les fiches produits, le panier, le checkout Stripe, les comptes Supabase et un back-office complet.

## Démarrage

```bash
npm install
copy .env.example .env.local
npm run dev
```

Sans variables externes, l’application utilise le catalogue de démonstration et simule la validation du paiement. Aucun faux secret n’est inclus.

## Mise en production

1. Créer les projets Supabase de staging et production.
2. Appliquer `supabase/migrations/202607240001_initial_schema.sql`, puis `supabase/seed.sql`.
3. Créer un compte Auth et renseigner `INITIAL_ADMIN_EMAIL`, puis exécuter `npm run bootstrap:admin`.
4. Configurer Stripe, le webhook `/api/stripe/webhook` et Resend.
5. Programmer `select public.release_expired_reservations();` toutes les 5 minutes avec Supabase Cron afin de libérer les paniers abandonnés.
6. Renseigner toutes les variables de `.env.example` dans Vercel.
7. Importer le catalogue depuis `/admin/produits/import`.

Les espaces `/admin` et `/compte` sont protégés automatiquement dès que Supabase est configuré. Les images produits sont stockées dans le bucket public `product-images`; les écritures restent réservées aux employés et administrateurs par RLS.

Le checkout recalcule les prix côté serveur, réserve atomiquement le stock pendant 30 minutes, puis ne décrémente le stock qu’après validation du webhook Stripe signé. Les confirmations de commande et le double opt-in de la newsletter sont envoyés par Resend.

## Contrôles

```bash
npm run typecheck
npm run lint
npm run build
```
