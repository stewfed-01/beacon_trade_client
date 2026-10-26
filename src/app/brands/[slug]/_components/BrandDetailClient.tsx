"use client";

import React from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { routes, waLink } from "@/lib/site";
import type { BrandDTO, ProductDTO } from "@/lib/types";
import BrandLogoImage from "@/components/BrandLogoImage";

interface Props {
  brand: BrandDTO;
  products: ProductDTO[];
}

export default function BrandDetailClient({ brand, products }: Props) {
  const isVerified = brand.dealerProof?.status === "verified";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-label-spec uppercase tracking-wider text-slate-500">
        <Link href={routes.brands} className="hover:text-secondary">
          Brands
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-900 truncate">{brand.displayName || brand.name}</span>
      </nav>

      {/* Brand Header Card */}
      <div className="mb-12 rounded-2xl border border-black/10 bg-white p-6 sm:p-10 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="rounded-full bg-slate-100 border border-slate-200 px-3 py-0.5 text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-emerald-600">verified</span>
              <span>{isVerified ? "Authorized Stockist" : "Certified Brand Line"}</span>
            </span>
          </div>

          <div className="h-16 mb-4 flex items-center">
            <BrandLogoImage
              brandName={brand.displayName || brand.name || "Brand"}
              brandSlug={brand.slug}
              cloudinaryUrl={brand.logoUrl}
              className="max-h-14 w-auto max-w-[220px] object-contain mix-blend-multiply"
              fallbackTextClassName="font-headline-sm text-3xl font-bold uppercase tracking-wider text-slate-800"
            />
          </div>

          <h1 className="font-headline-xl text-[36px] sm:text-[48px] font-bold uppercase tracking-tight text-slate-900 leading-none">
            {brand.displayName || brand.name}
          </h1>

          {brand.description ? (
            <p className="mt-3 font-body-md text-slate-600 max-w-xl text-sm leading-relaxed">
              {brand.description}
            </p>
          ) : (
            <p className="mt-3 font-body-md text-slate-600 max-w-xl text-sm leading-relaxed">
              Authentic materials and accessories catalogued by Beacon Trade Navi Mumbai.
            </p>
          )}

          {brand.website && (
            <a
              href={brand.website.startsWith("http") ? brand.website : `https://${brand.website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs font-mono text-sky-600 hover:underline"
            >
              <span>{brand.website.replace(/^https?:\/\//, "")}</span>
              <span className="material-symbols-outlined text-[13px]">open_in_new</span>
            </a>
          )}
        </div>

        <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 shrink-0 w-full md:w-auto text-center md:text-left">
          <span className="text-xs font-label-spec uppercase tracking-wider text-slate-500 font-bold block mb-1">
            Supplier &amp; Dispatch Hub
          </span>
          <span className="font-headline-sm text-lg font-bold text-slate-900 block">
            Beacon Trade Infrastructure Ltd.
          </span>
          <span className="text-[11px] font-mono text-slate-500 block mt-0.5">
            Turbhe MIDC, Navi Mumbai Depot
          </span>
          <a
            href={waLink(`Hi Beacon Trade, I need pricing & availability for ${brand.displayName || brand.name} products.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0b1a36] px-5 py-2.5 font-label-spec text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-slate-800 transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">chat</span>
            <span>Ask Rates on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Products under this Brand */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900">
            Available {brand.displayName || brand.name} Products ({products.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            In stock and ready for immediate counter pickup or MMR site dispatch.
          </p>
        </div>
        <a
          href={waLink(`Hi Beacon Trade, I need a bulk quote for ${brand.displayName || brand.name} products.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-label-spec font-bold uppercase text-slate-800 hover:text-secondary"
        >
          <span className="material-symbols-outlined text-[16px] text-emerald-600">chat</span>
          <span>Inquire Volume Contractor Rates</span>
        </a>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white">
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
