"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { routes } from "@/lib/site";

export interface MarqueeBrand {
  name: string;
  logo: string;
  alt: string;
  searchQuery: string;
}

export const PARTNER_BRANDS: MarqueeBrand[] = [
  { name: "3M", logo: "/threeM.png", alt: "3M VHB Tapes & Structural Glazing", searchQuery: "3M" },
  { name: "DOWSIL™", logo: "/dow.png", alt: "DOWSIL Silicone Sealants & Weatherproofing", searchQuery: "Dow" },
  { name: "McCoy Soudal", logo: "/mccoy_soudal.png", alt: "McCoy Soudal Silicones & Foams", searchQuery: "McCoy" },
  { name: "Soudal", logo: "/soudal.png", alt: "Soudal Construction Chemicals", searchQuery: "Soudal" },
  { name: "Boss", logo: "/boss.png", alt: "Boss HVAC & Silicone Sealants", searchQuery: "Boss" },
  { name: "Hilti", logo: "/hiltilogo.svg", alt: "Hilti Direct Fasteners & Anchors", searchQuery: "Hilti" },
  { name: "Fischer", logo: "/fisher.png", alt: "Fischer Fixing Systems & Chemical Anchors", searchQuery: "Fischer" },
  { name: "Enox", logo: "/enox.png", alt: "Enox Architectural Hardware & Glass Fittings", searchQuery: "Enox" },
  { name: "Alstrong", logo: "/alstrong.png", alt: "Alstrong ACP Panels & Cladding", searchQuery: "Alstrong" },
  { name: "Timex Bond", logo: "/timexbond.png", alt: "Timex Bond Aluminum Composite Panels", searchQuery: "Timex" },
];

function BrandItem({ brand }: { brand: MarqueeBrand }) {
  return (
    <Link
      href={routes.search(brand.searchQuery)}
      className="flex h-16 shrink-0 items-center px-7 sm:px-9 transition-transform duration-200 hover:scale-110 active:scale-95 group cursor-pointer"
      title={`Browse authentic ${brand.name} products in catalog`}
    >
      <img
        src={brand.logo}
        alt={brand.alt}
        loading="eager"
        className="h-9 sm:h-11 max-w-[150px] w-auto object-contain mix-blend-multiply opacity-90 transition-all duration-300 group-hover:opacity-100 drop-shadow-sm"
      />
    </Link>
  );
}

interface Props {
  heading?: string;
  badge?: string;
}

export default function BrandMarquee({
  heading = "Trusted Architectural & Industrial Brands We Supply",
  badge = "100% Genuine Materials",
}: Props) {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="relative w-full overflow-hidden border-y border-black/5 bg-white/40 py-8 shadow-inner backdrop-blur-lg"
    >
      <div className="mx-auto mb-6 flex max-w-[1440px] flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center md:px-margin">
        <span className="font-label-spec text-label-spec uppercase tracking-widest text-slate-500">
          {heading}
        </span>
        <span className="flex items-center gap-1 font-label-spec text-label-spec uppercase tracking-widest text-secondary">
          <span className="material-symbols-outlined text-sm">verified</span> {badge}
        </span>
      </div>

      <div className="group relative flex overflow-hidden">
        <div className="flex animate-[marquee_35s_linear_infinite] items-center whitespace-nowrap group-hover:[animation-play-state:paused]">
          {[...PARTNER_BRANDS, ...PARTNER_BRANDS, ...PARTNER_BRANDS, ...PARTNER_BRANDS].map((brand, idx) => (
            <BrandItem key={idx} brand={brand} />
          ))}
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `@keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-25%); } }
@media (prefers-reduced-motion: reduce) { .animate-\\[marquee_35s_linear_infinite\\] { animation: none !important; } }`,
        }}
      />
    </motion.section>
  );
}
