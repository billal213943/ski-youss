import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Ruler, ShieldCheck, Star, Truck } from "lucide-react";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchasePanel } from "@/components/product/product-purchase-panel";
import { ProductCard } from "@/components/product/product-card";
import { products } from "@/lib/demo-data";
import { getCatalogProduct, getCatalogProducts } from "@/lib/catalog-repository";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  if (!product) return {};
  return {
    title: `${product.brand} ${product.name}`,
    description: product.description,
    alternates: { canonical: `/produit/${product.slug}` },
    openGraph: { images: [{ url: product.image }] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  if (!product) notFound();
  const catalog = await getCatalogProducts();
  const similar = catalog
    .filter((item) => item.id !== product.id && (item.category === product.category || item.discipline === product.discipline))
    .slice(0, 4);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.brand} ${product.name}`,
    image: product.images,
    description: product.description,
    sku: product.variants[0].sku,
    brand: { "@type": "Brand", name: product.brand },
    aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: product.price / 100,
      highPrice: Math.max(...product.variants.map((variant) => variant.price)) / 100,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <div className="container-shell py-6 sm:py-10">
        <nav className="mb-6 flex items-center gap-1.5 overflow-hidden text-xs text-muted" aria-label="Fil d’Ariane">
          <Link href="/">Accueil</Link><ChevronRight className="size-3" /><Link href="/catalogue">Catalogue</Link><ChevronRight className="size-3" /><Link href={`/catalogue?categories=${product.category}`}>{product.category}</Link><ChevronRight className="size-3" /><span className="truncate text-foreground">{product.name}</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_.8fr] xl:gap-16">
          <ProductGallery product={product} />
          <ProductPurchasePanel product={product} />
        </div>
      </div>

      <section className="section-space border-t bg-surface">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="eyebrow text-accent-strong">Ce qu’il faut savoir</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.04em]">Pensé pour votre prochaine sortie.</h2>
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted">{product.description}</p>
            <div className="mt-8 rounded-[24px] bg-surface-strong p-6">
              <div className="flex items-start gap-4"><Ruler className="mt-1 size-5 text-accent-strong" /><div><h3 className="font-bold">Conseil de notre équipe</h3><p className="mt-2 text-sm leading-6 text-muted">{product.advice}</p></div></div>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold">Caractéristiques techniques</h2>
            <dl className="mt-5 divide-y rounded-[24px] border px-6">
              {[
                ["Marque", product.brand],
                ["Catégorie", product.category],
                ["Pratique", product.discipline],
                ["Niveau", product.level],
                ["Genre", product.gender],
                ["Année", String(product.year)],
                ["Patin", product.waist ? `${product.waist} mm` : "—"],
                ["Rayon", product.radius ? `${product.radius} m` : "—"],
                ["Fixations incluses", product.bindingsIncluded ? "Oui" : "Non"],
                ["État", product.condition],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-4 text-sm"><dt className="text-muted">{label}</dt><dd className="text-right font-semibold">{value}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section-space bg-surface-strong">
        <div className="container-shell">
          <div className="grid gap-4 sm:grid-cols-3">
            {[{ icon: Truck, title: "Expédition 24/48 h", text: "Suivi envoyé dès le départ." }, { icon: ShieldCheck, title: "Garantie incluse", text: "Matériel contrôlé et protégé." }, { icon: Star, title: `${product.rating}/5`, text: `${product.reviewCount} avis vérifiés.` }].map((item) => (
              <div key={item.title} className="rounded-[24px] bg-surface p-6"><item.icon className="size-5 text-accent-strong" /><h3 className="mt-5 font-bold">{item.title}</h3><p className="mt-1 text-sm text-muted">{item.text}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-shell">
          <p className="eyebrow text-accent-strong">Même terrain, autres sensations</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-5xl">Vous aimerez aussi.</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-6">
            {similar.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </div>
      </section>
    </>
  );
}
