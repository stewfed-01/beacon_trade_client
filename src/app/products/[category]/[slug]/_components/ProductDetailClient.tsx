"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { useQuote } from "@/components/QuoteContext";
import { useCompany } from "@/components/CompanyContext";
import type { ProductDTO } from "@/lib/types";
import { routes, site, waLink } from "@/lib/site";

interface Props {
  product: ProductDTO;
}

export default function ProductDetailClient({ product }: Props) {
  const { addItem } = useQuote();
  const { isIndia } = useCompany();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.label || "");
  const [selectedColour, setSelectedColour] = useState(product.colours[0]?.name || "");
  const [qty, setQty] = useState(1);

  // Multi-image gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  // Normalize all available images into a unified array
  const allImages = useMemo(() => {
    const list: { url: string; alt?: string }[] = [];
    if (Array.isArray(product.images) && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img?.url && typeof img.url === "string" && img.url.trim()) {
          list.push({ url: img.url, alt: img.alt || product.name });
        }
      });
    }
    if (list.length === 0 && (product as any).imageUrl) {
      list.push({ url: (product as any).imageUrl, alt: product.name });
    }
    return list;
  }, [product]);

  const hasImages = allImages.length > 0;
  const currentImage = hasImages ? allImages[activeImageIndex] || allImages[0] : null;

  const handlePrevImage = () => {
    if (allImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    if (allImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  // Keyboard navigation for image carousel
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      handlePrevImage();
    } else if (e.key === "ArrowRight") {
      handleNextImage();
    }
  };

  // Global key listener for lightbox
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (!isLightboxOpen) return;
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        handlePrevImage();
      } else if (e.key === "ArrowRight") {
        handleNextImage();
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isLightboxOpen, allImages.length]);

  // Touch swipe support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartXRef.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNextImage();
      } else {
        handlePrevImage();
      }
    }
    touchStartXRef.current = null;
  };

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
      image: currentImage?.url || product.images[0]?.url,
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
        {/* Product Media Gallery */}
        <div className="lg:col-span-5 flex flex-col gap-3.5">
          {/* Main Image Frame with Navigation Arrows */}
          <div
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="group relative bg-white p-6 sm:p-8 rounded-3xl border border-black/10 shadow-sm flex flex-col items-center justify-center min-h-[380px] sm:min-h-[420px] overflow-hidden focus:outline-none focus:ring-2 focus:ring-secondary/40 select-none transition-all"
          >
            {hasImages ? (
              <>
                {/* Main Product Image */}
                <div
                  onClick={() => setIsLightboxOpen(true)}
                  className="w-full h-full flex items-center justify-center cursor-zoom-in"
                  title="Click to view full image"
                >
                  <img
                    key={currentImage?.url}
                    src={currentImage?.url}
                    alt={currentImage?.alt || product.name}
                    className="max-h-[320px] sm:max-h-[360px] w-auto max-w-full object-contain transition-all duration-300 animate-in fade-in zoom-in-95"
                  />
                </div>

                {/* Left Arrow Button */}
                {allImages.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevImage();
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md hover:shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-20 border border-slate-200 cursor-pointer backdrop-blur-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                    title="Previous Image (Left Arrow)"
                    aria-label="Previous Image"
                  >
                    <span className="material-symbols-outlined text-[24px]">chevron_left</span>
                  </button>
                )}

                {/* Right Arrow Button */}
                {allImages.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextImage();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md hover:shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-20 border border-slate-200 cursor-pointer backdrop-blur-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                    title="Next Image (Right Arrow)"
                    aria-label="Next Image"
                  >
                    <span className="material-symbols-outlined text-[24px]">chevron_right</span>
                  </button>
                )}

                {/* Counter Pill Badge */}
                {allImages.length > 1 && (
                  <div className="absolute bottom-4 right-4 z-10 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm text-white font-mono text-[11px] font-bold flex items-center gap-1.5 shadow-sm border border-white/10">
                    <span className="material-symbols-outlined text-[13px] text-secondary">
                      photo_library
                    </span>
                    <span>
                      {activeImageIndex + 1} / {allImages.length}
                    </span>
                  </div>
                )}

                {/* Zoom Fullscreen Hint */}
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-slate-100/90 hover:bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-xs cursor-pointer"
                  title="Expand Full View"
                >
                  <span className="material-symbols-outlined text-[18px]">fullscreen</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 py-16">
                <span className="material-symbols-outlined text-[64px]">inventory_2</span>
                <span className="text-xs uppercase font-label-spec tracking-wider mt-2">
                  Stock Catalog Photo
                </span>
              </div>
            )}
          </div>

          {/* Interactive Thumbnail Selector Strip (rendered only when > 1 image) */}
          {allImages.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 pt-0.5 px-0.5 scrollbar-thin">
              {allImages.map((img, idx) => {
                const isActive = idx === activeImageIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-white p-1.5 overflow-hidden flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? "border-2 border-secondary ring-2 ring-secondary/30 shadow-md scale-105"
                        : "border border-slate-200/90 opacity-60 hover:opacity-100 hover:border-slate-400"
                    }`}
                    title={`View Image ${idx + 1}`}
                  >
                    <img
                      src={img.url}
                      alt={img.alt || `${product.name} ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Info & Action */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="rounded bg-secondary/15 px-2.5 py-0.5 text-xs font-mono font-bold text-slate-800 uppercase">
              {product.brandName}
            </span>
            <span className="text-xs font-mono text-slate-500 font-bold tracking-wider">
              Item Code: {product.code}
            </span>
            {product.quoteUnit && (
              <span className="rounded bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-mono font-bold text-slate-700 uppercase flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-amber-600">inventory_2</span>
                <span>Unit: {product.quoteUnit}</span>
              </span>
            )}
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

          {/* Variant Selectors & Pricing */}
          <div className="mt-8 pt-6 border-t border-black/10 flex flex-col gap-5">
            {/* Commercial Pricing & Packaging Unit Overview */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="max-w-md">
                <span className="text-[11px] font-label-spec uppercase tracking-wider text-slate-500 font-bold block mb-1">
                  {isIndia ? "Project Supply & Tenders" : "Trade Counter Pricing"}
                </span>

                {isIndia ? (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="font-headline-sm text-xl font-bold text-slate-900">
                        Wholesale Project RFQ
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300">
                        B2B Slab Rates
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Custom crate/carton lot rates, delivery schedules &amp; manufacturer batch test certificates provided for site approval.
                    </p>
                  </>
                ) : product.pricing?.mode === "public" && product.pricing?.amount ? (
                  <>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-headline-sm text-2xl sm:text-3xl font-bold text-slate-900">
                        ₹{product.pricing.amount.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-mono font-medium text-slate-500">
                        / {product.pricing.unit || product.quoteUnit || "unit"} + {product.pricing.gstPercent || 18}% GST
                      </span>
                      {product.pricing.mrp && product.pricing.mrp > product.pricing.amount && (
                        <span className="text-xs font-mono text-slate-400 line-through">
                          MRP ₹{product.pricing.mrp.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-emerald-700 font-medium mt-1 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Ready for 30-min Turbhe MIDC counter pickup · Single units or cartons
                    </p>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-headline-sm text-lg font-bold text-slate-900">
                      Trade Price on Request
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-200 text-slate-800">
                      Counter RFQ
                    </span>
                  </div>
                )}
              </div>

              <div className="text-right">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-0.5">
                  {isIndia ? "Project Order Unit" : "Order Base Unit"}
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-xs text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                  <span className="material-symbols-outlined text-[15px] text-amber-600">inventory_2</span>
                  <span className="capitalize">{product.quoteUnit || "Pieces (pcs)"}</span>
                </span>
              </div>
            </div>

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
                <span>{isIndia ? "Add to Project RFQ (BOQ)" : "Add to Counter Quote List"}</span>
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
              href={waLink(`Hi ${isIndia ? "Beacon Trade India" : "Beacon Trade"}, I want ${isIndia ? "a project tender quote" : "live counter pricing & stock"} for ${product.name} (${product.code})`)}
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

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && hasImages && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-5 right-5 z-50 h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Close (Esc)"
          >
            <span className="material-symbols-outlined text-[24px]">close</span>
          </button>

          {/* Modal Image Container */}
          <div
            className="relative max-w-4xl max-h-[85vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImage?.url}
              alt={currentImage?.alt || product.name}
              className="max-h-[80vh] max-w-full w-auto object-contain rounded-2xl shadow-2xl"
            />

            {/* Lightbox Arrows */}
            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-2 sm:-left-14 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-sm shadow-lg"
                  title="Previous"
                >
                  <span className="material-symbols-outlined text-[28px]">chevron_left</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-2 sm:-right-14 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-sm shadow-lg"
                  title="Next"
                >
                  <span className="material-symbols-outlined text-[28px]">chevron_right</span>
                </button>

                <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 font-mono text-xs text-white/70">
                  {activeImageIndex + 1} of {allImages.length}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
