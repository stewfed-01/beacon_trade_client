"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

/**
 * Logo source, in order of preference:
 *  1. `logo`: a file in /public/brands (best: fast, never breaks)
 *  2. `domain` + NEXT_PUBLIC_LOGO_DEV_TOKEN in .env.local (Logo.dev)
 *  3. the brand name as text
 * clearbit.com logos no longer work (service shut down Dec 2025).
 */
type Brand = { name: string; logo?: string; domain?: string };

const brands: Brand[] = [
  { name: "3M™ VHB™", logo: "/brands/3m.svg", domain: "3m.com" },
  { name: "Dow Corning", logo: "/brands/dow.svg", domain: "dow.com" },
  { name: "BOSS® Sealants", logo: "/brands/boss.png", domain: "bosssealants.com" },
  { name: "Soudal", logo: "/brands/soudal.svg", domain: "soudal.com" },
  { name: "McCoy Soudal", logo: "/brands/mccoy.png", domain: "mccoysoudal.com" },
  { name: "Enox Architectural", logo: "/brands/enox.png", domain: "enox.in" },
  { name: "Hilti Anchors", logo: "/brands/hilti.svg", domain: "hilti.com" },
  { name: "Fischer Fixings", logo: "/brands/fischer.svg", domain: "fischer.group" },
  { name: "Alstrong ACP", logo: "/brands/alstrong.png", domain: "alstrongindia.com" },
  { name: "Timex Bond", logo: "/brands/timexbond.png", domain: "timexbond.com" },
];

const TOKEN = process.env.NEXT_PUBLIC_LOGO_DEV_TOKEN;

function BrandItem({ brand }: { brand: Brand }) {
  // try local file first, then Logo.dev (if a token is set), then give up and show text
  const sources = [
    brand.logo,
    TOKEN && brand.domain ? `https://img.logo.dev/${brand.domain}?token=${TOKEN}&size=128&format=png` : undefined,
  ].filter(Boolean) as string[];

  const [attempt, setAttempt] = useState(0);
  const src = sources[attempt];

  return (
    <div className="flex h-12 shrink-0 items-center px-10">
      {src ? (
        <img
          src={src}
          alt={`${brand.name} logo`}
          className="h-10 w-auto max-w-[150px] object-contain mix-blend-multiply grayscale opacity-80 transition-all duration-300 hover:grayscale-0 hover:opacity-100"
          onError={() => setAttempt((a) => a + 1)}
        />
      ) : (
        <span className="font-headline-sm text-headline-sm font-semibold uppercase tracking-wider text-slate-700">
          {brand.name}
        </span>
      )}
    </div>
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
