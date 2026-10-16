"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { routes } from "@/lib/site";
import { fetchBrands } from "@/lib/api";
import type { BrandDTO } from "@/lib/types";

type BrandDisplay = { name: string; logo: string; slug: string };

const BRAND_LOGOS: Record<string, string> = {
  "3m": "/threeM.png",
  "dow": "/dow.png",
  "dowsil": "/dow.png",
  "boss": "/boss.png",
  "mccoy-soudal": "/mccoy_soudal.png",
  "mccoy": "/mccoy_soudal.png",
  "soudal": "/soudal.png",
  "enox": "/enox.png",
  "hilti": "/hiltilogo.svg",
  "fischer": "/fisher.png",
  "alstrong": "/alstrong.png",
  "timex": "/timexbond.png",
};

function getBrandLogo(name: string): string | null {
  const lower = name.toLowerCase().trim();
  if (lower.includes("mccoy")) return "/mccoy_soudal.png";
  if (lower.includes("soudal")) return "/soudal.png";
  for (const [key, path] of Object.entries(BRAND_LOGOS)) {
    if (lower.includes(key)) return path;
  }
  return null;
}

function BrandItem({ brand }: { brand: BrandDisplay }) {
  const [hasError, setHasError] = useState(false);

  return (
    <Link
      href={routes.brand(brand.slug)}
      className="flex h-16 shrink-0 items-center px-8 sm:px-10 transition-transform duration-200 hover:scale-110 active:scale-95 group cursor-pointer"
      title={`View ${brand.name} Products & Brand Certificate`}
    >
      {!hasError && brand.logo ? (
        <img
          src={brand.logo}
          alt={`${brand.name} logo`}
          className="h-10 sm:h-11 max-w-[160px] w-auto object-contain mix-blend-multiply opacity-85 transition-all duration-300 group-hover:opacity-100 drop-shadow-sm"
          onError={() => setHasError(true)}
        />
      ) : (
        <span className="font-headline-sm text-headline-sm font-semibold uppercase tracking-wider text-slate-700 group-hover:text-secondary">
          {brand.name}
        </span>
      )}
    </Link>
  );
}

export default function BrandMarquee() {
  const [brands, setBrands] = useState<BrandDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      try {
        const data = await fetchBrands();
        if (isMounted) {
          const list: BrandDisplay[] = data.map((b: BrandDTO) => ({
            name: b.displayName,
            logo: b.logoUrl || getBrandLogo(b.displayName) || "",
            slug: b.slug,
          }));
          setBrands(list);
        }
      } catch (err) {
        console.error("Failed to load brands for marquee:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="relative w-full overflow-hidden border-y border-black/5 bg-white/30 py-8 shadow-inner backdrop-blur-lg"
    >
      <div className="mx-auto mb-6 flex max-w-[1440px] flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center md:px-margin">
        <span className="font-label-spec text-label-spec uppercase tracking-widest text-slate-500">
          Direct Authorized Stockist &amp; Regional Trade Partner
        </span>
        <span className="flex items-center gap-1 font-label-spec text-label-spec uppercase tracking-widest text-secondary">
          <span className="material-symbols-outlined text-sm">lock</span> 100% Genuine Certified
        </span>
      </div>

      {isLoading ? (
        <div className="py-6 text-center text-xs font-mono text-slate-400 uppercase tracking-wider">
          Loading authorized brand partners...
        </div>
      ) : brands.length === 0 ? (
        <div className="py-6 text-center text-xs font-medium text-slate-500">
          No authorized brand partners found in the database.
        </div>
      ) : (
        <div className="group relative flex overflow-hidden">
          <div className="flex animate-[marquee_40s_linear_infinite] items-center whitespace-nowrap group-hover:[animation-play-state:paused]">
            {[...brands, ...brands, ...brands, ...brands].map((brand, idx) => (
              <BrandItem key={idx} brand={brand} />
            ))}
          </div>
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `@keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-25%); } }
@media (prefers-reduced-motion: reduce) { .animate-\\[marquee_40s_linear_infinite\\] { animation: none !important; } }`,
        }}
      />
    </motion.section>
  );
}
