"use client";

import React from "react";
import Link from "next/link";
import { routes } from "@/lib/site";
import type { BrandDTO } from "@/lib/types";

interface Props {
  brands: BrandDTO[];
}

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

export default function BrandsClient({ brands }: Props) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Header */}
      <div className="mb-12 border-b border-black/10 pb-8 text-center max-w-3xl mx-auto">
        <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">
          Authenticity &amp; Brand Certifications
        </span>
        <h1 className="mt-3 font-headline-xl text-[38px] sm:text-[50px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          Authorized <span className="text-secondary">Brand Partners</span>
        </h1>
        <p className="mt-4 font-body-lg text-slate-600 leading-relaxed">
          Beacon Trade is an authorized distributor and master stockist for globally recognized architectural brands. Every batch is certified authentic with test reports.
        </p>
      </div>

      {/* Brands Grid */}
      {brands.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 p-16 text-center bg-white/70 mb-16">
          <span className="material-symbols-outlined text-[54px] text-slate-300 mb-2">verified</span>
          <h2 className="font-headline-sm text-xl font-bold uppercase text-slate-800">No Brands Found</h2>
          <p className="mt-1 text-sm text-slate-500">There are currently no authorized brands catalogued in the database.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {brands.map((b) => {
            const logoSrc = b.logoUrl || getBrandLogo(b.displayName);

            return (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-3xl border border-black/10 bg-white p-7 shadow-sm hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-[11px] font-mono font-bold text-emerald-800 uppercase flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">verified</span>
                      <span>Authorized Stockist</span>
                    </span>
                    <span className="text-xs font-mono text-slate-400 font-bold">
                      {b.productCount} Items
                    </span>
                  </div>

                  {logoSrc && (
                    <div className="h-14 mb-4 flex items-center">
                      <img
                        src={logoSrc}
                        alt={`${b.displayName} logo`}
                        className="max-h-12 w-auto max-w-[160px] object-contain mix-blend-multiply"
                      />
                    </div>
                  )}

                  <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
                    {b.displayName}
                  </h2>
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                    {b.description || `Complete stock of genuine ${b.displayName} systems, factory sealed with warranty & batch test certificates.`}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between">
                  <Link
                    href={routes.brand(b.slug)}
                    className="inline-flex items-center gap-1.5 font-label-spec text-xs font-bold uppercase tracking-wider text-slate-900 hover:text-secondary transition-colors"
                  >
                    <span>View Certificate &amp; Products</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Authenticity Guarantee Banner */}
      <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-secondary text-slate-900 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[32px]">workspace_premium</span>
          </div>
          <div>
            <h3 className="font-headline-sm text-xl font-bold uppercase">
              100% Counterfeit Protection Guarantee
            </h3>
            <p className="text-xs text-white/70 mt-1 max-w-xl">
              We provide Manufacturer Test Certificates (MTC) and lot tracking for every carton of structural silicone and hardware leaving our warehouse.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
