"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown, Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import type { ProductCardDto } from "@/lib/types";
import { discountPercent } from "@/lib/utils";

type FilterKey = "category" | "brand" | "gender" | "discipline" | "level" | "year" | "color" | "condition";

const filterLabels: Record<FilterKey, string> = {
  category: "Catégorie",
  brand: "Marque",
  gender: "Genre",
  discipline: "Discipline",
  level: "Niveau",
  year: "Année",
  color: "Couleur",
  condition: "État",
};

const sortOptions = [
  ["popularity", "Popularité"],
  ["newest", "Nouveautés"],
  ["price-asc", "Prix croissant"],
  ["price-desc", "Prix décroissant"],
  ["promotion", "Promotions"],
  ["name-asc", "Nom A–Z"],
  ["name-desc", "Nom Z–A"],
];

const queryKeys: Record<FilterKey, string> = {
  category: "categories",
  brand: "brands",
  gender: "genders",
  discipline: "disciplines",
  level: "levels",
  year: "years",
  color: "colors",
  condition: "conditions",
};

function unique(items: (string | number)[]) {
  return [...new Set(items)].sort((a, b) => String(a).localeCompare(String(b), "fr", { numeric: true }));
}

function FiltersPanel({
  options,
  selected,
  toggle,
  priceMax,
  setPriceMax,
  flags,
  setFlag,
  reset,
}: {
  options: Record<FilterKey, (string | number)[]>;
  selected: Record<FilterKey, string[]>;
  toggle: (key: FilterKey, value: string) => void;
  priceMax: number;
  setPriceMax: (value: number) => void;
  flags: { promotion: boolean; inStock: boolean; bindings: boolean };
  setFlag: (key: keyof typeof flags, value: boolean) => void;
  reset: () => void;
}) {
  return (
    <div className="pb-6">
      <div className="flex items-center justify-between border-b pb-4">
        <span className="flex items-center gap-2 text-sm font-bold"><SlidersHorizontal className="size-4" /> Affiner</span>
        <button onClick={reset} className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-foreground"><RotateCcw className="size-3" /> Réinitialiser</button>
      </div>
      <Accordion.Root type="multiple" defaultValue={["category", "brand", "price"]}>
        {(Object.keys(filterLabels) as FilterKey[]).map((key) => (
          <Accordion.Item key={key} value={key} className="border-b">
            <Accordion.Header>
              <Accordion.Trigger className="group flex w-full items-center justify-between py-5 text-sm font-bold">
                {filterLabels[key]}
                <ChevronDown className="size-4 text-muted transition group-data-[state=open]:rotate-180" />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="pb-5">
              <div className="max-h-52 space-y-3 overflow-y-auto pr-2 thin-scrollbar">
                {options[key].map((value) => {
                  const text = String(value);
                  const checked = selected[key].includes(text);
                  return (
                    <label key={text} className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-3">
                        <input type="checkbox" checked={checked} onChange={() => toggle(key, text)} className="size-4 rounded accent-[#2d8fd5]" />
                        {key === "color" && <span className="size-3 rounded-full border" style={{ background: colorValue(text) }} />}
                        {text}
                      </span>
                    </label>
                  );
                })}
              </div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
        <Accordion.Item value="price" className="border-b">
          <Accordion.Header><Accordion.Trigger className="group flex w-full items-center justify-between py-5 text-sm font-bold">Prix <ChevronDown className="size-4 text-muted transition group-data-[state=open]:rotate-180" /></Accordion.Trigger></Accordion.Header>
          <Accordion.Content className="pb-5">
            <input type="range" min="100" max="1000" step="10" value={priceMax} onChange={(event) => setPriceMax(Number(event.target.value))} className="w-full accent-[#2d8fd5]" aria-label="Prix maximum" />
            <div className="mt-2 flex justify-between text-xs text-muted"><span>100 €</span><strong className="text-foreground">jusqu’à {priceMax} €</strong><span>1 000 €</span></div>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
      <div className="space-y-4 pt-5">
        {[["promotion", "En promotion"], ["inStock", "Disponible immédiatement"], ["bindings", "Fixations incluses"]].map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center justify-between text-sm font-medium">
            {label}
            <input type="checkbox" checked={flags[key as keyof typeof flags]} onChange={(event) => setFlag(key as keyof typeof flags, event.target.checked)} className="size-4 accent-[#2d8fd5]" />
          </label>
        ))}
      </div>
    </div>
  );
}

function colorValue(color: string) {
  const values: Record<string, string> = { Bleu: "#4b9ed1", Noir: "#151a1e", Rouge: "#d64045", Vert: "#588157" };
  return values[color] ?? "#dfe7ee";
}

export function CatalogClient({
  initialProducts,
  initialQuery,
  initialCategories,
}: {
  initialProducts: ProductCardDto[];
  initialQuery: string;
  initialCategories: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [sort, setSort] = useState(searchParams.get("sort") ?? "popularity");
  const [priceMax, setPriceMax] = useState(Number(searchParams.get("priceMax") ?? 1000));
  const [visible, setVisible] = useState(6);
  const [selected, setSelected] = useState<Record<FilterKey, string[]>>({
    category: initialCategories,
    brand: searchParams.get("brands")?.split(",").filter(Boolean) ?? [],
    gender: searchParams.get("genders")?.split(",").filter(Boolean) ?? [],
    discipline: searchParams.get("disciplines")?.split(",").filter(Boolean) ?? [],
    level: searchParams.get("levels")?.split(",").filter(Boolean) ?? [],
    year: searchParams.get("years")?.split(",").filter(Boolean) ?? [],
    color: searchParams.get("colors")?.split(",").filter(Boolean) ?? [],
    condition: searchParams.get("conditions")?.split(",").filter(Boolean) ?? [],
  });
  const [flags, setFlags] = useState({
    promotion: searchParams.get("promotion") === "1",
    inStock: searchParams.get("inStock") === "1",
    bindings: searchParams.get("bindings") === "1",
  });

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query), 220);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery) params.set("q", debouncedQuery);
    (Object.keys(selected) as FilterKey[]).forEach((key) => {
      if (selected[key].length) params.set(queryKeys[key], selected[key].join(","));
    });
    if (priceMax < 1000) params.set("priceMax", String(priceMax));
    if (flags.promotion) params.set("promotion", "1");
    if (flags.inStock) params.set("inStock", "1");
    if (flags.bindings) params.set("bindings", "1");
    if (sort !== "popularity") params.set("sort", sort);
    startTransition(() => router.replace(`/catalogue${params.size ? `?${params}` : ""}`, { scroll: false }));
  }, [debouncedQuery, selected, priceMax, flags, sort, router]);

  const options = useMemo<Record<FilterKey, (string | number)[]>>(
    () => ({
      category: unique(initialProducts.map((product) => product.category)),
      brand: unique(initialProducts.map((product) => product.brand)),
      gender: unique(initialProducts.map((product) => product.gender)),
      discipline: unique(initialProducts.map((product) => product.discipline)),
      level: unique(initialProducts.map((product) => product.level)),
      year: unique(initialProducts.map((product) => product.year)).reverse(),
      color: unique(initialProducts.map((product) => product.color)),
      condition: unique(initialProducts.map((product) => product.condition)),
    }),
    [initialProducts],
  );

  const filtered = useMemo(() => {
    const result = initialProducts.filter((product) => {
      const haystack = `${product.brand} ${product.name} ${product.category} ${product.discipline}`.toLowerCase();
      if (debouncedQuery && !haystack.includes(debouncedQuery.toLowerCase())) return false;
      const map: Record<FilterKey, string> = {
        category: product.category,
        brand: product.brand,
        gender: product.gender,
        discipline: product.discipline,
        level: product.level,
        year: String(product.year),
        color: product.color,
        condition: product.condition,
      };
      if ((Object.keys(selected) as FilterKey[]).some((key) => selected[key].length && !selected[key].includes(map[key]))) return false;
      if (product.price > priceMax * 100) return false;
      if (flags.promotion && !product.compareAtPrice) return false;
      if (flags.inStock && product.stockStatus === "out") return false;
      if (flags.bindings && !product.bindingsIncluded) return false;
      return true;
    });
    return result.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "newest") return b.year - a.year;
      if (sort === "promotion") return discountPercent(b.price, b.compareAtPrice) - discountPercent(a.price, a.compareAtPrice);
      if (sort === "name-asc") return a.name.localeCompare(b.name, "fr");
      if (sort === "name-desc") return b.name.localeCompare(a.name, "fr");
      return b.popularity - a.popularity;
    });
  }, [initialProducts, debouncedQuery, selected, priceMax, flags, sort]);

  const activeFilters = (Object.keys(selected) as FilterKey[]).flatMap((key) => selected[key].map((value) => ({ key, value })));
  const reset = () => {
    setSelected({ category: [], brand: [], gender: [], discipline: [], level: [], year: [], color: [], condition: [] });
    setFlags({ promotion: false, inStock: false, bindings: false });
    setPriceMax(1000);
    setQuery("");
  };

  const filtersProps = {
    options,
    selected,
    toggle: (key: FilterKey, value: string) => setSelected((current) => ({ ...current, [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value] })),
    priceMax,
    setPriceMax,
    flags,
    setFlag: (key: keyof typeof flags, value: boolean) => setFlags((current) => ({ ...current, [key]: value })),
    reset,
  };

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="max-w-3xl">
        <p className="eyebrow text-accent-strong">Équipement montagne</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-6xl">Trouvez votre prochaine ligne.</h1>
        <p className="mt-4 max-w-2xl text-muted">Une sélection exigeante pour chaque pratique, avec les informations qui comptent vraiment.</p>
      </div>

      <div className="mt-9 flex flex-col gap-3 rounded-[22px] border bg-surface p-3 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher une marque, un modèle…" className="border-0 bg-surface-strong pl-11 shadow-none" />
          {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-label="Effacer la recherche"><X className="size-4" /></button>}
        </div>
        <div className="flex gap-3">
          <Sheet>
            <SheetTrigger asChild><Button variant="outline" className="flex-1 lg:hidden"><Filter className="size-4" /> Filtres {activeFilters.length ? `(${activeFilters.length})` : ""}</Button></SheetTrigger>
            <SheetContent side="left" title="Filtres" className="overflow-y-auto"><FiltersPanel {...filtersProps} /></SheetContent>
          </Sheet>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-11 flex-1 rounded-full border bg-surface px-4 text-sm font-semibold outline-none sm:min-w-48" aria-label="Trier les produits">
            {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {activeFilters.map(({ key, value }) => (
            <button key={`${key}-${value}`} onClick={() => filtersProps.toggle(key, value)} className="flex items-center gap-2 rounded-full bg-surface-strong px-3 py-2 text-xs font-semibold">
              {value}<X className="size-3" />
            </button>
          ))}
          <button onClick={reset} className="px-3 py-2 text-xs font-semibold text-muted hover:text-foreground">Tout effacer</button>
        </div>
      )}

      <div className="mt-9 grid items-start gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="sticky top-28 hidden rounded-[24px] border bg-surface px-5 lg:block">
          <FiltersPanel {...filtersProps} />
        </aside>
        <section>
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-muted"><strong className="text-foreground">{filtered.length}</strong> produit{filtered.length > 1 ? "s" : ""}</p>
            <p className="hidden text-xs text-muted sm:block">Prix TTC · Livraison France métropolitaine</p>
          </div>
          {filtered.length ? (
            <>
              <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6">
                {filtered.slice(0, visible).map((product, index) => <ProductCard key={product.id} product={product} priority={index < 3} />)}
              </div>
              {visible < filtered.length && (
                <div className="mt-12 text-center">
                  <Button variant="outline" size="lg" onClick={() => setVisible((value) => value + 6)}>Charger plus de produits</Button>
                  <p className="mt-3 text-xs text-muted">{Math.min(visible, filtered.length)} sur {filtered.length}</p>
                </div>
              )}
            </>
          ) : (
            <div className="grid min-h-96 place-items-center rounded-[28px] border bg-surface text-center">
              <div><div className="mx-auto grid size-14 place-items-center rounded-full bg-surface-strong"><Search className="size-5 text-muted" /></div><h2 className="mt-5 text-xl font-bold">Aucun produit ne correspond</h2><p className="mt-2 text-sm text-muted">Retirez un filtre ou élargissez votre recherche.</p><Button variant="outline" className="mt-6" onClick={reset}>Réinitialiser les filtres</Button></div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
