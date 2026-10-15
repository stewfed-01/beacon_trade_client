"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { routes } from "@/lib/site";

type Brand = { name: string; logo: string; slug: string; scale?: string };

const brands: Brand[] = [
  { name: "3M™ VHB™", logo: "/threeM.png", slug: "3m", scale: "h-9 sm:h-10 max-w-[150px]" },
  { name: "Dow Corning", logo: "/dow.png", slug: "dowsil", scale: "h-9 sm:h-10 max-w-[150px]" },
  { name: "BOSS® Sealants", logo: "/boss.png", slug: "boss", scale: "h-10 sm:h-11 max-w-[170px]" },
  { name: "McCoy Soudal", logo: "/soudal.png", slug: "mccoy", scale: "h-10 sm:h-11 max-w-[160px]" },
  { name: "Enox Architectural", logo: "/enox.png", slug: "enox", scale: "h-10 sm:h-11 max-w-[160px]" },
  { name: "Hilti Anchors", logo: "/hiltilogo.svg", slug: "hilti", scale: "h-8 sm:h-9 max-w-[150px]" },
  { name: "Fischer Fixings", logo: "/fisher.png", slug: "fischer", scale: "h-9 sm:h-10 max-w-[160px]" },
  { name: "Alstrong ACP", logo: "/alstrong.png", slug: "alstrong", scale: "h-10 sm:h-11 max-w-[170px]" },
  { name: "Timex Bond", logo: "/timexbond.png", slug: "timex-bond", scale: "h-12 sm:h-14 max-w-[210px]" },
];

function BrandItem({ brand }: { brand: Brand }) {
  const [hasError, setHasError] = useState(false);

  return (
    <Link
      href={routes.brand(brand.slug)}
      className="flex h-16 shrink-0 items-center px-8 sm:px-10 transition-transform duration-200 hover:scale-110 active:scale-95 group cursor-pointer"
      title={`View ${brand.name} Products & Brand Certificate`}
    >
      {!hasError ? (
        <img
          src={brand.logo}
          alt={`${brand.name} logo`}
          className={`${
            brand.scale || "h-10 sm:h-11 max-w-[160px]"
          } w-auto object-contain mix-blend-multiply opacity-85 transition-all duration-300 group-hover:opacity-100 drop-shadow-sm`}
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

      <div className="group relative flex overflow-hidden">
        <div className="flex animate-[marquee_40s_linear_infinite] items-center whitespace-nowrap group-hover:[animation-play-state:paused]">
          {[...brands, ...brands, ...brands, ...brands].map((brand, idx) => (
            <BrandItem key={idx} brand={brand} />
          ))}
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `@keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-25%); } }
@media (prefers-reduced-motion: reduce) { .animate-\\[marquee_40s_linear_infinite\\] { animation: none !important; } }`,
        }}
      />
    </motion.section>
  );
}
