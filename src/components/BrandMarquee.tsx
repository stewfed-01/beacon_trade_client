"use client";

import React from "react";
import { motion } from "framer-motion";

const brands = [
  { name: "3M™ VHB™", domain: "3m.com" },
  { name: "Dow Corning", domain: "dow.com" },
  { name: "BOSS® Sealants", domain: "bosssealants.com" },
  { name: "Soudal", domain: "soudal.com" },
  { name: "McCoy Soudal", domain: "mccoysoudal.com" },
  { name: "Enox Architectural", domain: "enox.in" },
  { name: "Hilti Anchors", domain: "hilti.com" },
  { name: "Fischer Fixings", domain: "fischer.group" },
  { name: "Alstrong ACP", domain: "alstrongindia.com" },
  { name: "Timex Bond", domain: "timexbond.com" },
];

export default function BrandMarquee() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="w-full bg-slate-50est/30 backdrop-blur-lg border-y border-black/5 py-8 overflow-hidden relative shadow-inner"
    >
      <div className="max-w-[1440px] mx-auto px-margin mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <span className="font-label-spec text-label-spec uppercase tracking-widest text-slate-500">
          Direct Authorized Stockist &amp; Regional Trade Partner
        </span>
        <span className="font-label-spec text-label-spec text-secondary tracking-widest uppercase flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">lock</span> 100% Genuine Certified
        </span>
      </div>
      
      <div className="relative flex overflow-hidden group">
        <div className="flex animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused] whitespace-nowrap opacity-85 hover:opacity-100 transition-opacity items-center">
          {[...brands, ...brands, ...brands, ...brands].map((brand, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 px-10 shrink-0"
            >
              <img
                src={`https://logo.clearbit.com/${brand.domain}`}
                alt={`${brand.name} logo`}
                className="h-10 w-auto object-contain mix-blend-multiply grayscale hover:grayscale-0 transition-all duration-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <span className="font-headline-sm text-headline-sm uppercase tracking-wider text-slate-700 font-semibold">
                {brand.name}
              </span>
            </div>
          ))}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-25%); }
        }
      `}} />
    </motion.section>
  );
}
