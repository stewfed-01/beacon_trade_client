"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sectionVariants, staggerContainer } from "./animations";
import { useQuote } from "./QuoteContext";
import { fetchAllProducts } from "@/lib/api";
import type { ProductDTO } from "@/lib/types";

interface ProductItem {
  tags: string;
  stock: string;
  code: string;
  img: string;
  badge: string;
  brand: string;
  title: string;
  specs: { label: string; value: string }[];
  quoteName: string;
  quoteDesc: string;
  tdsDesc: string;
}

export default function ProductCatalog() {
  const { addToQuote, simulateToast } = useQuote();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      try {
        const prods = await fetchAllProducts();
        if (isMounted) {
          const mapped: ProductItem[] = prods.slice(0, 16).map((p: ProductDTO) => ({
            tags: `${p.name} ${p.code} ${p.brandName} ${p.categoryName} ${(p.searchKeywords || []).join(" ")}`,
            stock: p.stock?.status === "in_stock" ? "MMR Depot Stock" : "Available on Order",
            code: p.code,
            img: p.images?.[0]?.url || (p as any).imageUrl || "/Beacon_Logo.png",
            badge: p.standards?.[0] || (p.stock?.status === "in_stock" ? "Ready Stock" : "Special Order"),
            brand: p.brandName,
            title: p.name,
            specs: (p.specs && p.specs.length > 0)
              ? p.specs.slice(0, 3)
              : [
                  { label: "Category:", value: p.categoryName || "Architectural" },
                  { label: "Order Unit:", value: p.quoteUnit || "Units" },
                ],
            quoteName: `${p.name} (${p.code})`,
            quoteDesc: `${p.brandName} - ${p.quoteUnit || "Standard"}`,
            tdsDesc: `${p.name} Technical Data File`,
          }));
          setProducts(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch products for catalog:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = products.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.tags.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* SECTION 4: SEARCH & QUICK-SPEC BAND */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
        className="w-full bg-slate-50/30 backdrop-blur-md py-12 relative shadow-lg"
        id="quick-spec-section"
      >
        <div className="max-w-[1440px] mx-auto px-margin">
          <div className="bg-slate-100/50 backdrop-blur-2xl border border-black/10 p-6 lg:p-8 rounded-[18px] shadow-2xl flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <span className="font-label-spec text-label-spec uppercase tracking-widest text-secondary font-semibold">
                  Immediate Stock Lookup
                </span>
                <h3 className="font-headline-md text-headline-md text-slate-900 uppercase font-bold">
                  Search Central Inventory &amp; IS Standards
                </h3>
              </div>
              <div className="font-label-md text-label-md text-slate-500">
                Showing stock across 4,200 SKU lines in Navi Mumbai Depots
              </div>
            </div>

            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-secondary text-2xl">search</span>
              </div>
              <input
                className="w-full pl-12 pr-36 py-4 rounded-[10px] bg-slate-300/60 border border-black/5 text-slate-900 placeholder:text-slate-600 font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-secondary/40 shadow-inner backdrop-blur-md"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name, trade code, or spec: 995, VHB, G23F, EN 8400, ETA Option 1, DOWSIL..."
                type="text"
              />
              <button className="absolute right-2 top-2 bottom-2 px-6 rounded-full bg-secondary/90 backdrop-blur-md border border-secondary hover:bg-secondary text-on-secondary font-label-lg text-label-lg font-bold transition-all">
                Find SKU
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-label-spec text-label-spec text-slate-500 uppercase mr-2">
                Quick Tags:
              </span>
              {["Structural Silicone", "Weatherproof", "VHB", "EPDM", "Anchor", "Floor Spring"].map((tag) => (
                <button
                  key={tag}
                  className="filter-chip px-3 py-1.5 rounded-full bg-slate-200/60 border border-black/5 hover:bg-slate-300 text-slate-900 font-label-md text-label-md transition-all"
                  onClick={() => setSearchQuery(tag)}
                >
                  {tag}
                </button>
              ))}
              <button
                className="filter-chip px-3 py-1.5 rounded-full bg-slate-300/80 text-secondary font-label-md text-label-md transition-all border border-black/5"
                onClick={() => setSearchQuery("")}
              >
                Show All
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* SECTION 5: FEATURED SPECIFICATION PRODUCTS */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
        className="w-full bg-transparent py-20 relative"
      >
        <div className="max-w-[1440px] mx-auto px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-200/50 border border-black/10 font-label-spec text-label-spec uppercase tracking-widest text-secondary mb-2">
                <span>Verified High-Volume Trade Lines</span>
              </div>
              <h2 className="font-headline-xl text-headline-xl text-slate-900 uppercase font-bold tracking-tight">
                Core Specifications in Stock
              </h2>
            </div>
            <p className="font-body-md text-body-md text-slate-600 max-w-sm">
              Navi Mumbai ready-to-load quantities. Batch numbers tested for elongation, Shore A hardness, and wind-load shear.
            </p>
          </div>

          {isLoading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <div className="h-8 w-8 rounded-full border-2 border-secondary border-t-transparent animate-spin mb-3" />
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                Loading live products from database...
              </span>
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 px-6 rounded-3xl bg-white/70 border border-dashed border-slate-300 text-center max-w-xl mx-auto">
              <span className="material-symbols-outlined text-[48px] text-slate-300 mb-2">inventory_2</span>
              <h4 className="font-headline-sm text-lg font-bold uppercase text-slate-800">
                No Products Available
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                There are currently no products available in the database.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 px-6 rounded-3xl bg-white/70 border border-dashed border-slate-300 text-center max-w-xl mx-auto">
              <span className="material-symbols-outlined text-[48px] text-slate-300 mb-2">search_off</span>
              <h4 className="font-headline-sm text-lg font-bold uppercase text-slate-800">
                No Matching Products
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                No products found matching &ldquo;{searchQuery}&rdquo;. Try another term or clear the filter.
              </p>
              <button
                onClick={() => setSearchQuery("")}
                className="mt-4 px-4 py-1.5 rounded-full bg-slate-900 text-white text-xs font-label-spec uppercase font-bold"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
              <AnimatePresence>
                {filteredProducts.map((p) => (
                  <motion.div
                    key={p.code}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    className="product-card bg-slate-200/40 backdrop-blur-2xl border border-black/10 rounded-[18px] p-5 shadow-xl flex flex-col justify-between hover:shadow-[0_8px_30px_rgba(255,186,60,0.2)] hover:border-secondary/30 transition-all duration-300"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary font-label-spec text-label-spec uppercase font-bold">
                          In-Stock: {p.stock}
                        </span>
                        <span className="font-label-spec text-label-spec text-slate-500">Code: {p.code}</span>
                      </div>

                      <div className="w-full aspect-[4/3] rounded-[14px] overflow-hidden bg-slate-50/50 mb-4 relative">
                        <img className="w-full h-full object-contain p-2" alt={p.title} src={p.img} />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-50/80 backdrop-blur-md text-[10px] uppercase font-label-spec tracking-wider text-secondary">
                          {p.badge}
                        </span>
                      </div>

                      <div className="text-xs uppercase font-label-spec text-primary tracking-wider mb-1">{p.brand}</div>
                      <h4 className="font-headline-sm text-headline-sm text-slate-900 uppercase font-bold leading-tight mb-2">
                        {p.title}
                      </h4>

                      <div className="space-y-1.5 text-xs font-body-sm text-slate-600 py-2 bg-slate-100/40 rounded-xl px-3 mb-4">
                        {p.specs.map((spec, sIdx) => (
                          <div key={sIdx} className="flex justify-between">
                            <span>{spec.label}</span>
                            <span className="text-slate-900 font-medium">{spec.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <button
                        className="w-full py-2.5 px-4 rounded-full bg-secondary/90 hover:bg-secondary backdrop-blur-md border border-secondary text-on-secondary font-label-lg text-label-lg font-bold shadow-md transition-all flex items-center justify-center gap-2"
                        onClick={() => addToQuote(p.quoteName, p.quoteDesc)}
                      >
                        <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                        <span>Add to Quote</span>
                      </button>
                      <a
                        className="w-full py-2 px-4 rounded-full bg-slate-100/50 border border-black/5 hover:bg-slate-100 text-slate-900 font-label-md text-label-md transition-all flex items-center justify-center gap-1.5"
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          simulateToast("TDS Loaded", p.tdsDesc);
                        }}
                      >
                        <span className="material-symbols-outlined text-[15px] text-slate-500">description</span>
                        <span>Datasheet (PDF)</span>
                      </a>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </motion.section>
    </>
  );
}
