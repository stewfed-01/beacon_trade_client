/**
 * What the pages receive. These are plain, serialisable objects (no ObjectId / Date), so they can be
 * passed from a server component to a client component. Map your Mongoose documents into these.
 */
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "on_request";

export interface ProductDTO {
  id: string;                       // _id.toString()
  slug: string;                     // slug
  code: string;                     // code
  name: string;                     // name
  brandName: string;                // brand.displayName  (or product.brandName)
  categoryName: string;             // category.name      (or product.categoryName)
  categorySlug: string;             // category.slug
  grade?: string;                   // grade
  shortDescription?: string;        // shortDescription
  mainUse?: string;                 // mainUse
  packSize?: string;                // packSize
  sizes: { label: string }[];       // sizes[].label
  colours: { name: string; hex?: string }[]; // colours
  standards: string[];              // standards
  images: { url: string; alt?: string }[];   // images
  imageUrl?: string;                // primary image URL fallback
  datasheetUrl?: string;            // datasheet?.url
  datasheetRequiresPhone: boolean;  // datasheetRequiresPhone
  pricing: { mode: "quote_only" | "public"; amount?: number; unit?: string; gstPercent?: number; mrp?: number };
  quoteUnit: string;                // quoteUnit
  stock: { status: StockStatus; note?: string }; // stock
  isFeatured: boolean;
  isPopular: boolean;
  description?: string;
  surfaces?: string[];
  specs?: { label: string; value: string }[];
  relatedProducts?: ProductDTO[];
  applications?: any[];
  searchKeywords: string[];         // searchKeywords
}

export interface CategoryDTO {
  id: string;
  slug: string;
  name: string;
  intro?: string;
  imageUrl?: string;                // image?.url
  icon?: string;                    // Material Symbols name
  productCount: number;             // count of published products in the category
  brandNames: string[];             // distinct brand display names in the category
}

export interface BrandDTO {
  id: string;
  slug: string;
  displayName: string;
  name?: string;
  description?: string;
  website?: string;
  logoUrl?: string;                 // only send when showOnSite && dealerProof verified
  showOnSite: boolean;
  productCount: number;
  dealerProof?: {
    status: string;
    issuedBy?: string;
    validTill?: string;
    documentUrl?: string;
  };
}

export interface SealantRuleDTO {
  surface: string;                  // SealantRule.surface
  location: string;
  use: string;
  advice?: string;
  product: ProductDTO;              // populated `recommended`
}

export interface ProductsPageData {
  categories: CategoryDTO[];
  popular: ProductDTO[];
  /** Light list of every published product, used by the instant search box. */
  searchIndex: ProductDTO[];
  brands: BrandDTO[];
  rules: SealantRuleDTO[];
}

/* ---------------- Solutions page ---------------- */
export interface ApplicationItemDTO {
  id: string;                        // item._id
  label: string;                     // item.label, e.g. "Structural sealant"
  quantity: number;                  // default quantity
  unit: string;                      // item.unit
  optional: boolean;
  note?: string;
  product?: ProductDTO | any;        // populated item.product
  category?: { id?: string; name: string; slug: string; icon?: string; productCount?: number }; // populated item.category
}

export interface ApplicationDTO {
  id: string;
  slug: string;
  name: string;
  summary?: string;
  description?: string;
  imageUrl?: string;                 // image?.url
  image?: { url: string; key?: string; alt?: string; width?: number; height?: number };
  showSealantHelper: boolean;
  sortOrder?: number;
  isActive?: boolean;
  itemsCount?: number;
  items: ApplicationItemDTO[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectCardDTO {
  id: string;
  slug: string;
  title: string;
  kind?: string;
  location?: string;                 // [location.area, location.city].join(", ")
  scope?: string;
  coverUrl?: string;                 // photos[coverIndex]?.url
  applicationIds: string[];          // applications -> ids
  year?: number;
  isFeatured?: boolean;
}

export interface ProjectDTO extends ProjectCardDTO {
  description?: string;
  photos?: { url: string; alt?: string; caption?: string }[];
  applications?: { id: string; name: string; slug: string }[];
  productsUsed?: ProductDTO[];
  beforeAfter?: {
    title?: string;
    before?: { url: string; caption?: string };
    after?: { url: string; caption?: string };
  }[];
  clientName?: string;
  showClientName?: boolean;
}

export interface SolutionsPageData {
  applications: ApplicationDTO[];
  rules: SealantRuleDTO[];
  projects: ProjectCardDTO[];
  categories: { name: string; slug: string }[]; // for the footer
}
