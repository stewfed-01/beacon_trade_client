"use client";

import React from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { routes, waLink } from "@/lib/site";
import type { BrandDTO, ProductDTO } from "@/lib/types";

interface Props {
  brand: BrandDTO;
  products: ProductDTO[];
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

export default function BrandDetailClient({ brand, products }: Props) {
  const logoSrc = brand.logoUrl || getBrandLogo(brand.displayName);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-label-spec uppercase tracking-wider text-slate-500">
        <Link href={routes.brands} className="hover:text-secondary">
          Brands
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-900 truncate">{brand.displayName}</span>
      </nav>

      {/* Brand Header & Certificate Card */}
      <div className="mb-12 rounded-3xl border border-black/10 bg-white p-8 sm:p-12 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-mono font-bold text-emerald-800 uppercase flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>Authorized Master Stockist</span>
            </span>
          </div>

          {logoSrc && (
            <div className="h-16 mb-4 flex items-center">
              <img
                src={logoSrc}
                alt={`${brand.displayName} logo`}
                className="max-h-14 w-auto max-w-[200px] object-contain mix-blend-multiply"
              />
            </div>
          )}

          <h1 className="font-headline-xl text-[36px] sm:text-[48px] font-bold uppercase tracking-tight text-slate-900 leading-none">
            {brand.displayName}
          </h1>

          <p className="mt-3 font-body-md text-slate-600 max-w-xl text-sm leading-relaxed">
            {brand.description ||
              `Direct factory distribution and authenticated inventory for ${brand.displayName}. All products come with valid shelf-life warranties and batch manufacturing test certificates.`}
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 shrink-0 w-full md:w-auto text-center md:text-left">
          <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block mb-1">
            Official Distributorship
          </span>
          <span className="font-headline-sm text-lg font-bold text-slate-900 block">
            Beacon Trade Infrastructure Ltd.
          </span>
          <a
            href={waLink(`Hi Beacon Trade, please share the authorized distributorship certificate for ${brand.displayName}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 font-label-spec text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-slate-800 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Request Certificate PDF</span>
          </a>
        </div>
      </div>

      {/* Products under this Brand */}
      <div className="mb-6">
        <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900">
          Available {brand.displayName} Inventory ({products.length})
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          In stock and ready for immediate counter pickup or MMR dispatch.
        </p>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center bg-white">
          <p className="text-slate-500">No products currently catalogued under this brand.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
