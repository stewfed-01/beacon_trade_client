/** One place for contact details and links. */
export const site = {
  name: "Beacon Trade",
  tagline: "Where Quality Beckons",
  phone: { display: "+91 97680 24800", tel: "+919768024800" },
  phoneSecondary: { display: "+91 98334 27655", tel: "+919833427655" },
  whatsapp: "919833427655",
  whatsappDisplay: "+91 98334 27655",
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

export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
