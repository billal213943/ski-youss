export type ProductBadge = "Nouveau" | "Promo" | "Exclusivité";
export type StockStatus = "available" | "low" | "out";
export type ProductCategory =
  | "Ski"
  | "Chaussures"
  | "Snowboard"
  | "Textile"
  | "Accessoires";

export interface ProductVariantDto {
  id: string;
  sku: string;
  label: string;
  length?: number;
  price: number;
  compareAtPrice?: number;
  stock: number;
  weightGrams?: number;
}

export interface ProductCardDto {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  discipline: string;
  gender: string;
  level: string;
  year: number;
  waist?: number;
  color: string;
  condition: "Neuf" | "Occasion" | "Test";
  bindingsIncluded: boolean;
  price: number;
  compareAtPrice?: number;
  image: string;
  images: string[];
  badges: ProductBadge[];
  stockStatus: StockStatus;
  rating: number;
  reviewCount: number;
  popularity: number;
  variants: ProductVariantDto[];
  description: string;
  advice: string;
  radius?: number;
}

export interface CatalogQuery {
  q?: string;
  categories: string[];
  brands: string[];
  genders: string[];
  disciplines: string[];
  levels: string[];
  colors: string[];
  conditions: string[];
  years: number[];
  priceMin?: number;
  priceMax?: number;
  waistMin?: number;
  waistMax?: number;
  inStock?: boolean;
  promotion?: boolean;
  bindingsIncluded?: boolean;
  sort:
    | "popularity"
    | "newest"
    | "price-asc"
    | "price-desc"
    | "promotion"
    | "name-asc"
    | "name-desc";
  page: number;
}

export interface CartLine {
  productId: string;
  variantId: string;
  quantity: number;
  productSnapshot?: ProductCardDto;
}

export interface CartLineDetail extends CartLine {
  product: ProductCardDto;
  variant: ProductVariantDto;
}

export interface OrderDto {
  id: string;
  number: string;
  customer: string;
  total: number;
  status: "À préparer" | "Expédiée" | "Livrée" | "Annulée";
  paymentStatus: "Payée" | "En attente" | "Remboursée";
  createdAt: string;
  itemCount: number;
}
