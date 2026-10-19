"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuote } from "@/components/QuoteContext";
import type { ProductDTO } from "@/lib/types";
import { routes, site, waLink } from "@/lib/site";

interface Props {
  product: ProductDTO;
}

export default function ProductDetailClient({ product }: Props) {
  const { addItem } = useQuote();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.label || "");
  const [selectedColour, setSelectedColour] = useState(product.colours[0]?.name || "");
  const [qty, setQty] = useState(1);

  const handleAddToQuote = () => {
    addItem({
      productId: product.id,
      name: product.name,
      code: product.code,
      brandName: product.brandName,
      size: selectedSize,
      colour: selectedColour,
      quantity: qty,
      unit: product.quoteUnit || "pcs",
      image: product.images[0]?.url,
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-margin">
      {/* Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-label-spec uppercase tracking-wider text-slate-500">
        <Link href={routes.products} className="hover:text-secondary">
          Products
        </Link>
        <span>/</span>
        <Link href={routes.category(product.categorySlug)} className="hover:text-secondary">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="font-bold text-slate-900 truncate">{product.code}</span>
      </nav>

      {/* Main product presentation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Product Media */}
        <div className="lg:col-span-5 bg-white p-8 rounded-3xl border border-black/10 shadow-sm flex flex-col items-center justify-center min-h-[380px]">
          {product.images?.[0]?.url || (product as any).imageUrl ? (
            <img
              src={product.images?.[0]?.url || (product as any).imageUrl}
              alt={product.name}
              className="max-h-[320px] w-auto object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400 py-16">
              <span className="material-symbols-outlined text-[64px]">inventory_2</span>
              <span className="text-xs uppercase font-label-spec tracking-wider mt-2">
                Stock Catalog Photo
              </span>
            </div>
          )}
        </div>

        {/* Product Info & Action */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded bg-secondary/15 px-2.5 py-0.5 text-xs font-mono font-bold text-slate-800 uppercase">
              {product.brandName}
            </span>
            <span className="text-xs font-mono text-slate-500 font-bold tracking-wider">
              Item Code: {product.code}
            </span>
          </div>

          <h1 className="font-headline-xl text-[32px] sm:text-[42px] font-bold uppercase tracking-tight text-slate-900 leading-tight">
            {product.name}
          </h1>

          {product.mainUse && (
            <p className="mt-2 text-base font-semibold text-secondary">{product.mainUse}</p>
          )}

          {product.shortDescription && (
            <p className="mt-4 font-body-md text-sm text-slate-600 leading-relaxed max-w-2xl">
              {product.shortDescription}
            </p>
          )}

          {/* Standards & Certifications */}
          {product.standards.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-xs font-label-spec uppercase tracking-wider text-slate-400 font-bold">
                Tested to:
              </span>
              {product.standards.map((st) => (
                <span
                  key={st}
                  className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-mono font-semibold text-slate-700"
                >
                  {st}
                </span>
              ))}
            </div>
          )}

          {/* Variant Selectors */}
          <div className="mt-8 pt-6 border-t border-black/10 flex flex-col gap-5">
            {product.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-2">
                  Package Size / Packaging
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => setSelectedSize(s.label)}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all ${
                        selectedSize === s.label
                          ? "bg-slate-900 text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colours.length > 0 && (
              <div>
                <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-2">
                  Standard Colours
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colours.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColour(c.name)}
                      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        selectedColour === c.name
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity and Add to Quote button */}
            <div className="flex flex-wrap items-center gap-4 mt-2">
              <div className="flex items-center rounded-xl border border-slate-300 bg-white p-1">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="h-9 w-9 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold hover:bg-slate-200"
                >
                  -
                </button>
                <span className="w-16 text-center text-sm font-bold text-slate-900">
                  {qty} {product.quoteUnit || "pcs"}
                </span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="h-9 w-9 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold hover:bg-slate-200"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToQuote}
                className="flex-1 min-w-[200px] rounded-full bg-secondary py-3.5 px-6 font-label-lg font-bold text-slate-900 shadow hover:bg-amber-400 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                <span>Add to Quote List</span>
              </button>
            </div>
          </div>

          {/* Quick Help & Contact */}
          <div className="mt-8 p-4 rounded-2xl bg-slate-100 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-600 text-[20px]">verified</span>
              <span className="font-semibold text-slate-800">
                100% Guaranteed Genuine Brand Product with Batch Test Certificates
              </span>
            </div>
            <a
              href={waLink(`Hi Beacon Trade, I want live pricing & stock for ${product.name} (${product.code})`)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 font-bold hover:underline shrink-0 flex items-center gap-1"
            >
              <span>Instant WhatsApp Inquiry</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </a>
          </div>
        </div>
      </div>

      {/* Specifications & Compatible Surfaces */}
      {((product.specs && product.specs.length > 0) || (product.surfaces && product.surfaces.length > 0)) && (
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          {product.specs && product.specs.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-black/10 shadow-sm">
              <h2 className="text-base font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">tune</span>
                <span>Technical Specifications</span>
              </h2>
              <dl className="divide-y divide-slate-100 text-sm">
                {product.specs.map((spec, i) => (
                  <div key={i} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500 font-medium">{spec.label}</dt>
                    <dd className="text-slate-900 font-semibold text-right">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {product.surfaces && product.surfaces.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-black/10 shadow-sm">
              <h2 className="text-base font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">layers</span>
                <span>Compatible Substrates & Surfaces</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {product.surfaces.map((surf, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700"
                  >
                    <span className="material-symbols-outlined text-emerald-600 text-[16px]">check_circle</span>
                    <span>{surf}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detailed Description */}
      {product.description && (
        <div className="mt-8 bg-white p-6 rounded-2xl border border-black/10 shadow-sm">
          <h2 className="text-base font-bold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">description</span>
            <span>Application & Overview</span>
          </h2>
          <p className="text-sm font-body-md text-slate-600 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>
      )}

      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <div className="mt-14">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold uppercase tracking-tight text-slate-900">
              Compatible Tools & Accessories
            </h2>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              System Pairing
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {product.relatedProducts.map((relProd) => (
              <Link
                key={relProd.id}
                href={routes.product(relProd.categorySlug || product.categorySlug, relProd.slug)}
                className="group block p-4 bg-white rounded-2xl border border-black/10 hover:border-secondary/60 hover:shadow-md transition-all"
              >
                <div className="h-32 w-full flex items-center justify-center bg-slate-50 rounded-xl overflow-hidden mb-3">
                  {relProd.images?.[0]?.url || (relProd as any).imageUrl ? (
                    <img
                      src={relProd.images?.[0]?.url || (relProd as any).imageUrl}
                      alt={relProd.name}
                      className="max-h-24 w-auto object-contain group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-slate-300 text-[40px]">inventory_2</span>
                  )}
                </div>
                <div className="text-[11px] font-mono text-secondary font-bold uppercase">{relProd.brandName}</div>
                <div className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                  {relProd.name}
                </div>
                <div className="mt-1 text-xs text-slate-500 font-mono">{relProd.code}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
