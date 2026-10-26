"use client";

import React from "react";
import Link from "next/link";
import { routes, waLink } from "@/lib/site";
import type { BrandDTO } from "@/lib/types";
import BrandLogoImage from "@/components/BrandLogoImage";
import BrandMarquee from "@/components/BrandMarquee";

interface Props {
  brands: BrandDTO[];
}

export default function BrandsClient({ brands = [] }: Props) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* ---------------- Header ---------------- */}
      <div className="mb-12 border-b border-black/10 pb-8 text-center max-w-3xl mx-auto">
        <span className="font-label-spec text-label-spec font-bold uppercase tracking-widest text-secondary">
          Certified Systems &amp; Materials
        </span>
        <h1 className="mt-3 font-headline-xl text-[38px] sm:text-[50px] font-bold uppercase tracking-tight text-slate-900 leading-none">
          Brands &amp; <span className="text-secondary">Product Lines</span>
        </h1>
        <p className="mt-4 font-body-lg text-slate-600 leading-relaxed text-sm sm:text-base">
          Explore genuine architectural materials, proprietary trade brands, and authorized systems catalogued and supplied by Beacon Trade.
        </p>
      </div>

      {/* ---------------- Brands Grid (from Database) ---------------- */}
      {brands.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-16 text-center bg-white/70 mb-16">
          <span className="material-symbols-outlined text-[52px] text-slate-300 mb-2">category</span>
          <h2 className="font-headline-sm text-xl font-bold uppercase text-slate-800">
            No Brands Catalogued Yet
          </h2>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            Brands added and managed in the admin dashboard will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {brands.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-6 sm:p-7 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div>
                {/* Status Badge & Product Count */}
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-slate-100 border border-slate-200 px-3 py-0.5 text-[11px] font-mono font-bold text-slate-700 uppercase flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-emerald-600">verified</span>
                    <span>{b.dealerProof?.status === "verified" ? "Authorized Stockist" : "Certified Brand"}</span>
                  </span>
                  <span className="text-xs font-mono text-slate-400 font-bold">
                    {b.productCount} {b.productCount === 1 ? "Product" : "Products"}
                  </span>
                </div>

                {/* Logo or Typographic Fallback */}
                <div className="h-14 mb-4 flex items-center">
                  <BrandLogoImage
                    brandName={b.displayName || b.name || "Brand"}
                    brandSlug={b.slug}
                    cloudinaryUrl={b.logoUrl}
                    className="max-h-12 w-auto max-w-[170px] object-contain mix-blend-multiply"
                    fallbackTextClassName="font-headline-sm text-2xl font-bold uppercase tracking-wider text-slate-800"
                  />
                </div>

                {/* Brand Name */}
                <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
                  {b.displayName || b.name}
                </h2>

                {/* Description from Schema */}
                {b.description && (
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-3">
                    {b.description}
                  </p>
                )}

                {/* Optional website link from schema */}
                {b.website && (
                  <a
                    href={b.website.startsWith("http") ? b.website : `https://${b.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-mono text-sky-600 hover:underline"
                  >
                    <span>{b.website.replace(/^https?:\/\//, "")}</span>
                    <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                  </a>
                )}
              </div>

              {/* Action Buttons: Browse Products Button */}
              <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between gap-3">
                <Link
                  href={routes.brand(b.slug)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0b1a36] px-4 py-2 font-label-spec text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-800 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">inventory_2</span>
                  <span>Browse Products</span>
                </Link>

                <a
                  href={waLink(`Hello Beacon Trade, I need availability & pricing for ${b.displayName || b.name} products.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-label-spec font-bold uppercase text-slate-600 hover:text-emerald-700 transition-colors"
                  title="Ask on WhatsApp"
                >
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">chat</span>
                  <span className="hidden xs:inline">Inquire</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---------------- Partner Marquee from /public ---------------- */}
      <div className="border-t border-black/10 pt-10">
        <BrandMarquee />
      </div>
    </div>
  );
}
