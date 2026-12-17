export interface CompanyContactInfo {
  name: string;
  subtitle: string;
  phone: { display: string; tel: string; raw: string };
  whatsapp: string;
  whatsappDisplay: string;
}

export const COMPANY_CONTACTS: Record<"india" | "trade", CompanyContactInfo> = {
  india: {
    name: "Beacon Trade India",
    subtitle: "Corporate & Projects Hub",
    phone: { display: "+91 74000 56500", tel: "+917400056500", raw: "7400056500" },
    whatsapp: "917400056500",
    whatsappDisplay: "+91 74000 56500",
  },
  trade: {
    name: "Beacon Trade",
    subtitle: "Everyday Buyers & Trade Depot",
    phone: { display: "+91 74000 56501", tel: "+917400056501", raw: "7400056501" },
    whatsapp: "917400056501",
    whatsappDisplay: "+91 74000 56501",
  },
};

/** One place for contact details and links. */
export const site = {
  name: "Beacon Trade",
  tagline: "Where Quality Beckons",
  phone: { display: "+91 74000 56501", tel: "+917400056501", raw: "7400056501" },
  phoneSecondary: { display: "+91 74000 56500", tel: "+917400056500", raw: "7400056500" },
  phoneTrade: { display: "+91 74000 56501", tel: "+917400056501", raw: "7400056501" },
  phoneIndia: { display: "+91 74000 56500", tel: "+917400056500", raw: "7400056500" },
  whatsapp: "917400056501",
  whatsappDisplay: "+91 74000 56501",
  whatsappTrade: "917400056501",
  whatsappTradeDisplay: "+91 74000 56501",
  whatsappIndia: "917400056500",
  whatsappIndiaDisplay: "+91 74000 56500",
  email: "info@beacontrade.in",
  address: "Plot C-48/2, TTC Industrial Area, MIDC Pawane / Turbhe Corridor, Navi Mumbai, MH 400705",
  area: "Turbhe MIDC, Navi Mumbai",
  hours: [
    { days: "Mon – Fri", time: "08:30 – 19:30" },
    { days: "Saturday", time: "09:00 – 17:00" },
    { days: "Sunday", time: "On-call dispatch" },
  ],
};

/** Central routes map across Beacon Trade and Beacon Trade India. */
export const routes = {
  home: "/",
  gateway: "/?switch=1",

  // BEACON TRADE (Everyday buyers)
  trade: "/beacon-trade",
  tradeAlias: "/trade",

  // BEACON TRADE INDIA (Corporate & Projects)
  india: "/beacon-trade-india",
  indiaAlias: "/india",
  solutions: "/solutions",
  services: "/services",
  servicesInterior: "/services/interior",
  servicesExterior: "/services/exterior",
  repairs: "/repairs",

  // COMMON (Both sides use these)
  quote: "/quote",
  products: "/products",
  allProducts: "/products/all",
  category: (slug: string) => `/products/${slug}`,
  product: (p: { categorySlug: string; slug: string } | string, maybeSlug?: string) => {
    if (typeof p === "string") {
      return `/products/${p}/${maybeSlug || ""}`;
    }
    return `/products/${p.categorySlug}/${p.slug}`;
  },
  search: (q: string) => (q ? `/products/all?q=${encodeURIComponent(q)}` : "/products/all"),

  brands: "/brands",
  brand: (slug: string) => `/brands/${slug}`,

  projects: "/projects",
  project: (slug: string) => `/projects/${slug}`,

  about: "/about",
  contact: "/contact",

  // ADMIN
  admin: "/admin",
  faqs: "/faqs",
  downloads: "/downloads",
};

export const waLink = (text: string, phone?: string) => {
  const target = phone || site.whatsapp;
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
};
