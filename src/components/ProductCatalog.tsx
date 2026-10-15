"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sectionVariants, staggerContainer } from "./animations";
import { useQuote } from "./QuoteContext";

interface Product {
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

const PRODUCTS: Product[] = [
  {
    tags: "Structural Silicone Dow DOWSIL 995",
    stock: "4,200 pcs",
    code: "DOW-995-BL",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBQTi1Z38d_jQDVgKwxZP9S7-Fa2VZm1VUOFlGWc0jU_qIamg4Z9udxUdpvy7NtOpwlp9x6CIAFv88QUfe38Nwshkm_RyTxubefVRqbOGyl3-KiYHIVx3n3q3mno1mA9OGwL91Hg0F7Q2Gdjuv7wMf1h-wP7D7CM5Kbo8y2M2dff4T0En0nkk0DvevBLt-NJdynCD10yBO_p_Bmg2NhQvfMiwtZmmQQxfLl-wK533cIqsYvk2ob1Gu_",
    badge: "ASTM C1184",
    brand: "Dow Silicones Corporation",
    title: "DOWSIL™ 995 Structural Silicone",
    specs: [
      { label: "Sizes:", value: "600ml Sausage / 310ml" },
      { label: "Colours:", value: "Black, Architectural Grey" },
      { label: "Movement:", value: "±50% Structural Class" },
    ],
    quoteName: "DOWSIL™ 995 Structural Sealant",
    quoteDesc: "600ml Foil - 1 Box (20 units)",
    tdsDesc: "DOWSIL 995 Structural Data File",
  },
  {
    tags: "3M VHB Tape G23F Glazing",
    stock: "380 Rolls",
    code: "3M-VHB-G23F",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDZetGNWaVQjHpyRD088wD_Ppv6BrOWStD1un9u-IXUNm2-724t_xAWxA0M_fDoexfxVeS2RtBynoogpdTlTAQDOSMLs2Eeohl35sAzMQCJKHXPpOom5oqCOv_EEMqsiKxHZynvwuF4zdn6PAqYfEVRvlHWmIytgM4myVWAN2_w9fRSdHp59CMT_ouwyangIx1AstLRU42XOaKvphRDjhDPKuSh7_f2n7RrWXkbf-vl_P7wbtxCrr_f",
    badge: "AAMA Verified",
    brand: "3M Commercial Solutions",
    title: "3M™ VHB™ Glazing Tape G23F",
    specs: [
      { label: "Thickness:", value: "2.3mm Closed-Cell Foam" },
      { label: "Roll Widths:", value: "12mm, 19mm, 25mm" },
      { label: "Roll Length:", value: "16.5m Industrial Roll" },
    ],
    quoteName: "3M™ VHB™ Glazing Tape G23F",
    quoteDesc: "19mm x 2.3mm x 16.5m (Ctn of 12)",
    tdsDesc: "3M VHB Technical Brochure",
  },
  {
    tags: "Fischer Anchor Bolts Heavy Duty",
    stock: "8,500 pcs",
    code: "FSC-FH2-15",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4HU-Wly40pfCTCUtj1KMhqG8TimzaIbzXRoxLEgj3hvvRihL0IP4YgWoJz16CS1qbn696gFyS_I_YYjxE7qouzLpgXFB6EXTuQgr9bDuNxuNZI7BvTumsirHupfrQDxJGH17CgBQnpJHfjFp499PCC4puvn0WEQS39hM115fij8bkPubs_1AWycQvMQaaMZINyOObpFk5Y6wMc0cbofB0FGDgSL_kNJ9w-2riX2gW5-OQJqCkxc0z",
    badge: "ETA Option 1",
    brand: "Fischer Fixing Systems",
    title: "Fischer Anchor Bolt FH II High-Perf",
    specs: [
      { label: "Material:", value: "A4 Stainless Steel (316)" },
      { label: "Diameter:", value: "15mm Bore / M10 Thread" },
      { label: "Substrate:", value: "Cracked & Non-Cracked C20" },
    ],
    quoteName: "Fischer High-Performance Anchor FH II",
    quoteDesc: "M10 A4 Stainless - Box of 50",
    tdsDesc: "Fischer ETA Option 1 Calculation",
  },
  {
    tags: "Enox Floor Spring Glass Hardware 150kg",
    stock: "140 Sets",
    code: "ENX-FS-8400",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAigPFqO0sZD0aRdFAD8EMg6RNTnxap8_o6ue5yRhw4N-6c3FbjyKkNhqyoqVFz4jYG3rXKpbDSFLkEOZaN-REws-6ZkKTIT0L2uSiUdXT_RQn6kvf77KsBhFGl7DOfysmqwEa86igTeW13soXXTN2ZGmxVENwiS50U10DAtoO3Qcw5Q2NYeKlRmW79PFbFb-LUpPwilKnkYLm3t4zR0FePlIMdUPOX-feTSNmvQgKZ_LCzuKcmu-1S",
    badge: "EN 1154 Certified",
    brand: "Enox Architectural Hardware",
    title: "Enox Heavy-Duty Floor Spring 150kg",
    specs: [
      { label: "Capacity:", value: "Up to 150kg Glass Panel" },
      { label: "Durability:", value: "500,000 Tested Cycles" },
      { label: "Finish:", value: "SSS Satin Stainless Steel" },
    ],
    quoteName: "Enox Floor Spring FS-8400 (150kg)",
    quoteDesc: "Complete set with SSS plate & pivot",
    tdsDesc: "Enox EN 1154 Spec Sheet",
  },
];

export default function ProductCatalog() {
  const { addToQuote, simulateToast } = useQuote();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = PRODUCTS.filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.tags.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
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
                      <img className="w-full h-full object-cover mix-blend-multiply" alt={p.title} src={p.img} />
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
        </div>
      </motion.section>
    </>
  );
}
