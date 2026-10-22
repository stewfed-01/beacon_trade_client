"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { ProductDTO, CategoryDTO, BrandDTO } from "@/lib/types";
import { useCompany } from "@/components/CompanyContext";
import { useQuote } from "@/components/QuoteContext";
import { routes, site, waLink } from "@/lib/site";
import { ProductImage, StockBadge } from "@/components/ui";

interface Props {
  initialProducts: ProductDTO[];
  categories: CategoryDTO[];
  brands: BrandDTO[];
}

type ViewMode = "grid" | "table";
type SortOption = "featured" | "name_asc" | "name_desc" | "brand_asc" | "price_asc" | "price_desc";

export default function AllProductsClient({
  initialProducts,
  categories,
  brands,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { side, isIndia, isTrade, setCompany, switchCompany, homeHref } = useCompany();
  const { addItem, getQty, quoteCount } = useQuote();

  // Search and filter states initialized from URL params if present
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get("brand") || "all");
  const [stockFilter, setStockFilter] = useState<"all" | "in_stock" | "order">(
    (searchParams.get("stock") as any) || "all"
  );
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const p = parseInt(searchParams.get("page") || "1", 10);
    return isNaN(p) || p < 1 ? 1 : p;
  });
  const [itemsPerPage, setItemsPerPage] = useState<number>(16);
  const catalogTopRef = useRef<HTMLDivElement>(null);

  // Sync state when URL params change (e.g. back/forward navigation or external links)
  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null && q !== searchQuery) setSearchQuery(q);

    const cat = searchParams.get("category");
    if (cat !== null && cat !== selectedCategory) setSelectedCategory(cat);

    const b = searchParams.get("brand");
    if (b !== null && b !== selectedBrand) setSelectedBrand(b);

    const pg = parseInt(searchParams.get("page") || "1", 10);
    if (!isNaN(pg) && pg !== currentPage) setCurrentPage(pg);
  }, [searchParams]);

  // Update URL params when filters change (shallow without reload)
  const updateUrlParams = useCallback(
    (newParams: { q?: string; category?: string; brand?: string; stock?: string; page?: number }) => {
      const params = new URLSearchParams(searchParams.toString());
      if (newParams.q !== undefined) {
        if (newParams.q.trim()) params.set("q", newParams.q.trim());
        else params.delete("q");
      }
      if (newParams.category !== undefined) {
        if (newParams.category !== "all") params.set("category", newParams.category);
        else params.delete("category");
      }
      if (newParams.brand !== undefined) {
        if (newParams.brand !== "all") params.set("brand", newParams.brand);
        else params.delete("brand");
      }
      if (newParams.stock !== undefined) {
        if (newParams.stock !== "all") params.set("stock", newParams.stock);
        else params.delete("stock");
      }
      if (newParams.page !== undefined) {
        if (newParams.page > 1) params.set("page", newParams.page.toString());
        else params.delete("page");
      }

      const queryString = params.toString();
      const targetUrl = queryString ? `${pathname}?${queryString}` : pathname;
      router.replace(targetUrl, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
    updateUrlParams({ q: val, page: 1 });
  };

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
    updateUrlParams({ category: slug, page: 1 });
  };

  const handleBrandChange = (brandName: string) => {
    setSelectedBrand(brandName);
    setCurrentPage(1);
    updateUrlParams({ brand: brandName, page: 1 });
  };

  const handleStockFilterChange = (status: "all" | "in_stock" | "order") => {
    setStockFilter(status);
    setCurrentPage(1);
    updateUrlParams({ stock: status, page: 1 });
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedBrand("all");
    setStockFilter("all");
    setSortBy("featured");
    setCurrentPage(1);
    router.replace(pathname, { scroll: false });
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedBrand !== "all" ||
    stockFilter !== "all";

  // Category counts based on initial products
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: initialProducts.length };
    for (const p of initialProducts) {
      if (p.categorySlug) {
        counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1;
      }
    }
    return counts;
  }, [initialProducts]);

  // Brand options with product counts
  const brandOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of initialProducts) {
      if (p.brandName) {
        counts[p.brandName] = (counts[p.brandName] || 0) + 1;
      }
    }
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [initialProducts]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const qClean = q.replace(/[^a-z0-9]/g, "");
      result = result.filter((p) => {
        const titleMatch = p.name.toLowerCase().includes(q);
        const codeMatch = p.code.toLowerCase().replace(/[^a-z0-9]/g, "").includes(qClean);
        const brandMatch = p.brandName.toLowerCase().includes(q);
        const catMatch = p.categoryName.toLowerCase().includes(q);
        const gradeMatch = p.grade?.toLowerCase().includes(q) || false;
        const mainUseMatch = p.mainUse?.toLowerCase().includes(q) || false;
        const keywordsMatch = (p.searchKeywords || []).some((k) => k.toLowerCase().includes(q));
        const specsMatch = (p.specs || []).some(
          (s) => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)
        );
        return (
          titleMatch ||
          codeMatch ||
          brandMatch ||
          catMatch ||
          gradeMatch ||
          mainUseMatch ||
          keywordsMatch ||
          specsMatch
        );
      });
    }

    // Category filter
    if (selectedCategory !== "all") {
      result = result.filter((p) => p.categorySlug === selectedCategory);
    }

    // Brand filter
    if (selectedBrand !== "all") {
      result = result.filter((p) => p.brandName === selectedBrand);
    }

    // Stock filter
    if (stockFilter === "in_stock") {
      result = result.filter((p) => p.stock.status === "in_stock");
    } else if (stockFilter === "order") {
      result = result.filter((p) => p.stock.status !== "in_stock");
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        case "brand_asc":
          return a.brandName.localeCompare(b.brandName);
        case "price_asc": {
          const pA = a.pricing?.amount ?? 999999;
          const pB = b.pricing?.amount ?? 999999;
          return pA - pB;
        }
        case "price_desc": {
          const pA = a.pricing?.amount ?? -1;
          const pB = b.pricing?.amount ?? -1;
          return pB - pA;
        }
        case "featured":
        default: {
          if (a.isPopular && !b.isPopular) return -1;
          if (!a.isPopular && b.isPopular) return 1;
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return 0;
        }
      }
    });

    return result;
  }, [initialProducts, searchQuery, selectedCategory, selectedBrand, stockFilter, sortBy]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredProducts.length);

  const paginatedProducts = useMemo(() => {
    return filteredProducts.slice(startIndex, endIndex);
  }, [filteredProducts, startIndex, endIndex]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (safeCurrentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }
    if (safeCurrentPage >= totalPages - 3) {
      return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, "...", safeCurrentPage - 1, safeCurrentPage, safeCurrentPage + 1, "...", totalPages];
  }, [safeCurrentPage, totalPages]);

  const handlePageChange = (newPage: number) => {
    const clamped = Math.max(1, Math.min(newPage, totalPages));
    setCurrentPage(clamped);
    updateUrlParams({ page: clamped });
    catalogTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 md:px-margin">
      {/* 1. Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4 pt-1 sm:pt-2 flex items-center gap-2 font-label-spec text-label-spec uppercase tracking-widest text-slate-500">
        <Link href={homeHref} className="hover:text-primary transition-colors">
          Home
        </Link>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <Link href={routes.products} className="hover:text-primary transition-colors">
          Products
        </Link>
        <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        <span className="text-slate-900 font-bold">All Products</span>
      </nav>

      {/* 2. Top Header & Title */}
      <div className="mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-black/10 pb-6">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3.5 py-1 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-secondary shadow-[0_0_8px_#f59e0b] animate-pulse" />
            <span className="font-label-spec text-[11px] font-bold uppercase tracking-widest text-slate-800">
              Live Central Inventory · Navi Mumbai Depots
            </span>
          </div>
          <h1 className="font-headline-xl text-[36px] sm:text-[48px] font-bold uppercase leading-tight tracking-tight text-slate-900">
            All Products <span className="text-secondary">Directory</span>
          </h1>
          <p className="mt-2 max-w-2xl font-body-md text-body-md text-slate-600">
            Complete catalogue of certified architectural sealants, structural glazing tapes, fasteners, ACP, and window hardware. Instant pricing and RFQ builder.
          </p>
        </div>

        {/* Quick Stats Pill */}
        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          <div className="rounded-xl border border-black/10 bg-white/80 px-4 py-2 text-center shadow-sm">
            <div className="text-lg font-bold text-slate-900">{initialProducts.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Total SKUs</div>
          </div>
          <div className="rounded-xl border border-black/10 bg-white/80 px-4 py-2 text-center shadow-sm">
            <div className="text-lg font-bold text-secondary">{categories.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Categories</div>
          </div>
          <div className="rounded-xl border border-black/10 bg-white/80 px-4 py-2 text-center shadow-sm">
            <div className="text-lg font-bold text-primary">{brands.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Brands</div>
          </div>
        </div>
      </div>

      {/* 3. Company Pricing Distinction & Switcher Ribbon */}
      <div
        className={`mb-8 overflow-hidden rounded-xl border transition-all duration-300 shadow-md ${
          isIndia
            ? "border-amber-500/30 bg-gradient-to-r from-slate-900 via-[#0b1a36] to-slate-900 text-white"
            : "border-black/10 bg-gradient-to-r from-amber-50/90 via-white to-slate-50 text-slate-900"
        }`}
      >
        <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl shadow-inner ${
                isIndia ? "bg-amber-400 text-slate-950" : "bg-primary text-white"
              }`}
            >
              <span className="material-symbols-outlined text-[26px]">
                {isIndia ? "domain" : "storefront"}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider ${
                    isIndia
                      ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                      : "bg-secondary/20 text-secondary border border-secondary/30"
                  }`}
                >
                  {isIndia ? "Corporate & Projects Mode" : "Everyday Buyers & Contractors"}
                </span>
                <span className="text-[11px] opacity-70">
                  {isIndia ? "Beacon Trade India" : "Beacon Trade"}
                </span>
              </div>
              <h2 className="mt-1 font-headline-sm text-[20px] font-bold uppercase tracking-wide">
                {isIndia
                  ? "Showing Corporate Wholesale & Project RFQ Tiers"
                  : "Showing Trade & Contractor Counter Pricing"}
              </h2>
              <p
                className={`mt-1 text-xs max-w-2xl leading-relaxed ${
                  isIndia ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {isIndia
                  ? "B2B commercial volume rates with 100% GST Input Tax Credit (ITC), formal test certificates, and project BOQ supply. Bulk case & pallet dispatch."
                  : "Transparent unit prices (+18% GST). Immediate counter pickup at MIDC Turbhe & fast MMR courier dispatch. Single-pack orders accepted."}
              </p>
            </div>
          </div>

          {/* Division Switcher Button */}
          <div className="shrink-0 flex items-center gap-2 self-start md:self-center">
            <button
              onClick={() => {
                const nextSide = isIndia ? "trade" : "india";
                setCompany(nextSide);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-label-spec font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 ${
                isIndia
                  ? "bg-white text-slate-900 hover:bg-slate-100 hover:shadow-lg"
                  : "bg-primary text-white hover:bg-primary/90 hover:shadow-lg"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
              <span>
                {isIndia
                  ? "Switch to Beacon Trade (Retail)"
                  : "Switch to Beacon Trade India (B2B RFQ)"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Live Search & Multi-Faceted Filters Bar */}
      <div ref={catalogTopRef} className="mb-6 space-y-4 scroll-mt-32">
        {/* Main Search Input */}
        <div className="relative w-full">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-secondary">
            <span className="material-symbols-outlined text-[24px]">search</span>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by product name, trade code (e.g. 995, 789, VHB, G23F), brand, or spec..."
            className="w-full rounded-2xl border border-black/10 bg-white/90 py-4 pl-12 pr-28 font-body-md text-body-md text-slate-900 placeholder:text-slate-400 shadow-sm backdrop-blur-md focus:border-secondary focus:outline-none focus:ring-4 focus:ring-secondary/20 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange("")}
              className="absolute right-12 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear search"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[11px] text-slate-400 hidden sm:inline">
            {filteredProducts.length} items{totalPages > 1 ? ` · Page ${safeCurrentPage}/${totalPages}` : ""}
          </span>
        </div>

        {/* Category Filter Pills (Scrollable Row) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            onClick={() => handleCategoryChange("all")}
            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-label-spec font-bold uppercase tracking-wider transition-all ${
              selectedCategory === "all"
                ? "bg-secondary text-slate-950 shadow-md ring-2 ring-secondary/50"
                : "border border-black/10 bg-white/80 text-slate-700 hover:bg-slate-100 hover:border-black/20"
            }`}
          >
            <span>All Categories</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                selectedCategory === "all" ? "bg-slate-950/20 text-slate-950 font-bold" : "bg-slate-200 text-slate-600"
              }`}
            >
              {categoryCounts["all"] || initialProducts.length}
            </span>
          </button>

          {categories.map((cat) => {
            const count = categoryCounts[cat.slug] || 0;
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-label-spec font-bold uppercase tracking-wider transition-all ${
                  isSelected
                    ? "bg-secondary text-slate-950 shadow-md ring-2 ring-secondary/50"
                    : "border border-black/10 bg-white/80 text-slate-700 hover:bg-slate-100 hover:border-black/20"
                }`}
              >
                {cat.icon && (
                  <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
                )}
                <span>{cat.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                    isSelected ? "bg-slate-950/20 text-slate-950 font-bold" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter Row: Brand Dropdown, Stock Dropdown, Sort, View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white/70 p-3 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Brand Filter */}
            <div className="relative">
              <select
                value={selectedBrand}
                onChange={(e) => handleBrandChange(e.target.value)}
                className="h-10 rounded-xl border border-black/10 bg-white px-3 pr-8 text-xs font-label-spec font-medium text-slate-800 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 cursor-pointer shadow-sm"
              >
                <option value="all">All Brands ({brands.length})</option>
                {brandOptions.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name} ({b.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Stock Filter */}
            <div className="relative">
              <select
                value={stockFilter}
                onChange={(e) => handleStockFilterChange(e.target.value as any)}
                className="h-10 rounded-xl border border-black/10 bg-white px-3 pr-8 text-xs font-label-spec font-medium text-slate-800 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 cursor-pointer shadow-sm"
              >
                <option value="all">All Stock Status</option>
                <option value="in_stock">In Stock (Navi Mumbai Depot)</option>
                <option value="order">Available on Order</option>
              </select>
            </div>

            {/* Clear All Button if active */}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-dashed border-red-300 bg-red-50/70 px-3 text-xs font-label-spec font-bold text-red-600 hover:bg-red-100 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="hidden sm:inline font-mono">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 rounded-xl border border-black/10 bg-white px-3 pr-8 text-xs font-label-spec font-medium text-slate-800 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 cursor-pointer shadow-sm"
              >
                <option value="featured">Recommended & Popular</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
                <option value="brand_asc">Brand: A to Z</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            {/* View Mode Toggle: Grid vs Table */}
            <div className="flex items-center rounded-xl border border-black/10 bg-slate-100 p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`grid h-8 w-8 place-items-center rounded-lg transition-all ${
                  viewMode === "grid" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
                title="Grid Card View"
                aria-label="Grid View"
              >
                <span className="material-symbols-outlined text-[18px]">grid_view</span>
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`grid h-8 w-8 place-items-center rounded-lg transition-all ${
                  viewMode === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
                title="BOM / Table View"
                aria-label="Table View"
              >
                <span className="material-symbols-outlined text-[18px]">table_rows</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="font-mono text-slate-400 text-[11px] uppercase tracking-wider">Active:</span>
            {searchQuery && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 text-slate-800 font-medium">
                Query: “{searchQuery}”
                <button onClick={() => handleSearchChange("")} className="hover:text-red-600">
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}
            {selectedCategory !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary/20 px-2.5 py-1 text-slate-900 font-medium border border-secondary/30">
                Category: {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                <button onClick={() => handleCategoryChange("all")} className="hover:text-red-600">
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}
            {selectedBrand !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-primary font-medium border border-primary/20">
                Brand: {selectedBrand}
                <button onClick={() => handleBrandChange("all")} className="hover:text-red-600">
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}
            {stockFilter !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800 font-medium border border-emerald-300">
                Stock: {stockFilter === "in_stock" ? "Ready Stock" : "On Order"}
                <button onClick={() => handleStockFilterChange("all")} className="hover:text-red-600">
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* 5. Products Content Area */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-12 text-center shadow-sm backdrop-blur-md">
          <span className="material-symbols-outlined text-[48px] text-slate-300 mb-3">
            search_off
          </span>
          <h3 className="font-headline-sm text-[22px] font-bold uppercase text-slate-800">
            No products match your criteria
          </h3>
          <p className="mt-2 max-w-md mx-auto text-sm text-slate-500">
            We stock over 4,200 architectural items in our Navi Mumbai depots. Try loosening your search terms or contact our trade desk directly.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-2.5 text-xs font-label-spec font-bold uppercase tracking-wider text-slate-900 shadow-sm hover:shadow"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              Clear All Filters
            </button>
            <a
              href={waLink(`Hello ${site.name}, I'm looking for a product: "${searchQuery}"`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-6 py-2.5 text-xs font-label-spec font-bold uppercase tracking-wider text-slate-800 hover:bg-slate-50 shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px] text-emerald-600">chat</span>
              Inquire on WhatsApp
            </a>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {paginatedProducts.map((p) => {
            const qty = getQty(p.id);
            const href = routes.product(p);
            const price = p.pricing?.mode === "public" && p.pricing?.amount != null;
            const out = p.stock?.status === "out_of_stock";

            return (
              <motion.article
                key={p.id}
                layout
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={`group relative flex h-full flex-col overflow-hidden rounded-[20px] border bg-white/90 shadow-md backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:shadow-xl ${
                  isIndia
                    ? "border-amber-400/20 hover:border-amber-500/50 hover:shadow-[0_12px_36px_rgba(245,158,11,0.18)]"
                    : "border-black/10 hover:border-secondary/50 hover:shadow-[0_12px_36px_rgba(15,23,42,0.1)]"
                }`}
              >
                {/* Image Section */}
                <Link href={href} className="relative block" aria-label={`${p.name}, details`}>
                  <ProductImage
                    src={p.images?.[0]?.url || (p as any).imageUrl}
                    alt={p.images?.[0]?.alt ?? p.name}
                    code={p.code}
                    className="aspect-[4/3] w-full"
                  />
                  <div className="absolute left-3 top-3">
                    <StockBadge status={p.stock.status} />
                  </div>
                  {p.standards?.[0] && (
                    <span className="absolute right-3 top-3 rounded bg-primary px-2 py-0.5 font-label-spec text-[10px] font-bold uppercase tracking-wider text-white shadow">
                      {p.standards[0]}
                    </span>
                  )}
                  {/* Sweep highlight */}
                  <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/60 opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />
                </Link>

                {/* Content Section */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="truncate font-label-spec text-label-spec font-semibold uppercase tracking-wider text-primary">
                      {p.brandName}
                    </span>
                    <span className="shrink-0 rounded border border-dashed border-primary/40 bg-primary/5 px-2 py-0.5 font-mono text-[11px] tracking-wider text-primary">
                      {p.code}
                    </span>
                  </div>

                  <h3 className="font-headline-sm text-[20px] font-bold uppercase leading-[23px] text-slate-900">
                    <Link href={href} className="hover:text-primary transition-colors">
                      {p.name}
                    </Link>
                  </h3>

                  {/* Specification pills */}
                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    {p.grade && (
                      <div className="flex items-center justify-between border-b border-dashed border-black/5 pb-1">
                        <span className="text-slate-400">Grade:</span>
                        <span className="font-medium text-slate-800">{p.grade}</span>
                      </div>
                    )}
                    {p.packSize && (
                      <div className="flex items-center justify-between border-b border-dashed border-black/5 pb-1">
                        <span className="text-slate-400">Pack Size:</span>
                        <span className="font-medium text-slate-800">{p.packSize}</span>
                      </div>
                    )}
                    {p.sizes && p.sizes.length > 0 && (
                      <div className="flex items-center justify-between border-b border-dashed border-black/5 pb-1">
                        <span className="text-slate-400">Sizes:</span>
                        <span className="font-medium text-slate-800 truncate max-w-[150px]">
                          {p.sizes.slice(0, 2).map((s) => s.label).join(" · ")}
                          {p.sizes.length > 2 && <span className="text-secondary"> +{p.sizes.length - 2}</span>}
                        </span>
                      </div>
                    )}
                    {p.mainUse && (
                      <div className="flex items-center justify-between border-b border-dashed border-black/5 pb-1">
                        <span className="text-slate-400">Use:</span>
                        <span className="font-medium text-slate-800 line-clamp-1 text-right">{p.mainUse}</span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Area: Pricing Card and Action Buttons stick together at the bottom */}
                  <div className="mt-auto flex flex-col pt-4">
                    {/* Company-Differentiated Pricing Card Box */}
                    {isIndia ? (
                      /* BEACON TRADE INDIA PRICING DISPLAY */
                      <div className="rounded-md border border-amber-300/80 bg-amber-50/70 p-2.5 sm:p-3 shadow-xs">
                        <div className="flex items-center justify-between gap-1">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                            <span className="material-symbols-outlined text-[16px] text-amber-700">domain</span>
                            Corporate Wholesale Tier
                          </span>
                          <span className="rounded bg-amber-200 text-amber-950 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                            B2B RFQ
                          </span>
                        </div>
                        <div className="mt-2 text-slate-800">
                          {price ? (
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-headline-sm text-[20px] font-bold text-slate-900">
                                ₹{p.pricing.amount!.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[11px] font-mono text-slate-600">
                                / {p.pricing.unit ?? p.quoteUnit} (Base)
                              </span>
                            </div>
                          ) : (
                            <div className="text-xs font-semibold text-slate-800">
                              Contract & BOQ Tender Rate
                            </div>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 border-t border-amber-200/80 pt-1.5 text-[10px] text-amber-900/90 font-mono">
                          <span>Case & Pallet Discounter</span>
                          <span className="font-bold text-emerald-800">100% ITC Eligible</span>
                        </div>
                      </div>
                    ) : (
                      /* BEACON TRADE (RETAIL / TRADE) PRICING DISPLAY */
                      <div className="rounded-md border border-black/10 bg-slate-50/80 p-2.5 sm:p-3">
                        <div className="flex items-center justify-between gap-1">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                            <span className="material-symbols-outlined text-[16px] text-secondary">storefront</span>
                            Trade Counter Rate
                          </span>
                          <span className="rounded bg-slate-200 text-slate-700 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                            Depot Stock
                          </span>
                        </div>
                        <div className="mt-2">
                          {price ? (
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <span className="font-headline-md text-[22px] font-bold text-slate-900">
                                ₹{p.pricing.amount!.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[11px] font-mono text-slate-500">
                                / {p.pricing.unit ?? p.quoteUnit} + GST
                              </span>
                              {p.pricing.mrp && p.pricing.mrp > p.pricing.amount! && (
                                <span className="text-[10px] font-mono text-slate-400 line-through ml-1">
                                  MRP ₹{p.pricing.mrp.toLocaleString("en-IN")}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="text-xs font-medium text-slate-600 flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px] text-secondary">sell</span>
                              Trade Price on Request
                            </div>
                          )}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 font-mono border-t border-black/5 pt-1.5">
                          <span>Single Unit & Box Dispatch</span>
                          <span className="text-secondary font-semibold">MMR Pickup Ready</span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-3 space-y-2">
                      {out ? (
                        <a
                          href={waLink(`Hello ${isIndia ? "Beacon Trade India" : "Beacon Trade"}, when will ${p.name} (${p.code}) be back in stock?`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-black/10 bg-slate-100 font-label-lg text-label-lg font-semibold text-slate-900 transition hover:bg-slate-200"
                        >
                          <span className="material-symbols-outlined text-[18px] text-secondary">chat</span> Ask Availability
                        </a>
                      ) : (
                        <button
                          onClick={() =>
                            addItem({
                              productId: p.id,
                              name: p.name,
                              code: p.code,
                              brandName: p.brandName,
                              unit: p.quoteUnit,
                              href,
                              image: p.images?.[0]?.url,
                            })
                          }
                          className={`relative flex min-h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-full font-label-lg text-label-lg font-bold shadow-md transition-all active:scale-[0.98] ${
                            qty > 0
                              ? "border border-secondary bg-secondary/15 text-slate-900"
                              : isIndia
                              ? "bg-slate-900 text-amber-300 hover:bg-slate-800 hover:shadow-lg"
                              : "bg-secondary text-slate-900 hover:shadow-[0_6px_24px_rgba(245,158,11,0.45)]"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {qty > 0 ? "check_circle" : "add_circle"}
                          </span>
                          {qty > 0
                            ? `${isIndia ? "In Project RFQ" : "In your list"} · ${qty}`
                            : isIndia
                            ? "Add to Project RFQ"
                            : "Add to Quote"}
                        </button>
                      )}

                      <div className="flex items-center gap-2">
                        {p.datasheetUrl && (
                          <a
                            href={p.datasheetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-9 flex-1 items-center justify-center gap-1 rounded-full border border-black/10 bg-white/70 text-xs font-label-spec font-medium text-slate-700 hover:bg-white transition-colors"
                          >
                            <span className="material-symbols-outlined text-[15px] text-slate-500">description</span>
                            Datasheet
                          </a>
                        )}
                        <a
                          href={waLink(
                            `Hello ${isIndia ? "Beacon Trade India" : "Beacon Trade"}, please send ${isIndia ? "wholesale volume quote" : "trade price"} for: ${p.name} (${p.code})`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-9 px-3 items-center justify-center gap-1 rounded-full border border-black/10 bg-white/70 text-xs font-label-spec font-medium text-emerald-700 hover:bg-emerald-50 transition-colors"
                          title="WhatsApp Inquiry"
                        >
                          <span className="material-symbols-outlined text-[15px] text-emerald-600">chat</span>
                          Inquire
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        /* TABLE / BOM VIEW */
        <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white shadow-md">
          <table className="w-full text-left text-sm text-slate-800">
            <thead className="border-b border-black/10 bg-slate-50 text-[11px] font-mono uppercase tracking-wider text-slate-500">
              <tr>
                <th className="p-4">SKU / Item</th>
                <th className="p-4">Category</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Specs & Pack</th>
                <th className="p-4">Stock</th>
                <th className="p-4">
                  {isIndia ? "Corporate Wholesale Tier" : "Trade Unit Price"}
                </th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {paginatedProducts.map((p) => {
                const qty = getQty(p.id);
                const href = routes.product(p);
                const price = p.pricing?.mode === "public" && p.pricing?.amount != null;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Item */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-black/10 bg-slate-50">
                          <ProductImage
                            src={p.images?.[0]?.url || (p as any).imageUrl}
                            alt=""
                            code=""
                            className="h-full w-full"
                          />
                        </div>
                        <div>
                          <Link href={href} className="font-bold text-slate-900 hover:text-primary transition-colors block">
                            {p.name}
                          </Link>
                          <span className="font-mono text-[11px] text-primary">{p.code}</span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-4 text-xs text-slate-600 font-medium">
                      {p.categoryName}
                    </td>

                    {/* Brand */}
                    <td className="p-4 text-xs font-bold text-slate-900">
                      {p.brandName}
                    </td>

                    {/* Specs */}
                    <td className="p-4 text-xs text-slate-600">
                      <div>{p.packSize || "Standard Pack"}</div>
                      {p.grade && <div className="text-[11px] text-slate-400 font-mono">{p.grade}</div>}
                    </td>

                    {/* Stock */}
                    <td className="p-4">
                      <StockBadge status={p.stock.status} />
                    </td>

                    {/* Company Differentiated Pricing */}
                    <td className="p-4">
                      {isIndia ? (
                        <div className="text-xs">
                          {price ? (
                            <span className="font-bold text-slate-900">
                              ₹{p.pricing.amount!.toLocaleString("en-IN")}{" "}
                              <span className="text-[10px] text-slate-500 font-normal">
                                / {p.pricing.unit ?? p.quoteUnit} (Base)
                              </span>
                            </span>
                          ) : (
                            <span className="text-amber-800 font-semibold text-[11px]">
                              B2B Volume RFQ Tier
                            </span>
                          )}
                          <div className="text-[10px] font-mono text-emerald-700">
                            100% ITC Eligible
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs">
                          {price ? (
                            <div>
                              <span className="font-bold text-slate-900 text-[14px]">
                                ₹{p.pricing.amount!.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[10px] text-slate-500 ml-1">
                                + 18% GST
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-600 font-medium">Trade RFQ</span>
                          )}
                          <div className="text-[10px] text-slate-400 font-mono">
                            Depot Counter Rate
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() =>
                            addItem({
                              productId: p.id,
                              name: p.name,
                              code: p.code,
                              brandName: p.brandName,
                              unit: p.quoteUnit,
                              href,
                              image: p.images?.[0]?.url,
                            })
                          }
                          className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-label-spec font-bold transition-all ${
                            qty > 0
                              ? "bg-secondary/20 text-slate-900 border border-secondary"
                              : isIndia
                              ? "bg-slate-900 text-amber-300 hover:bg-slate-800"
                              : "bg-secondary text-slate-900 hover:shadow-md"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {qty > 0 ? "check" : "add"}
                          </span>
                          <span>{qty > 0 ? `Added (${qty})` : isIndia ? "RFQ" : "Quote"}</span>
                        </button>

                        {p.datasheetUrl && (
                          <a
                            href={p.datasheetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-slate-50 text-slate-600 hover:bg-white"
                            title="Download Datasheet"
                          >
                            <span className="material-symbols-outlined text-[16px]">description</span>
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. Pagination Controls */}
      {filteredProducts.length > 0 && (
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white/70 p-4 shadow-sm backdrop-blur-md">
          <div className="text-xs font-mono text-slate-600">
            Showing <span className="font-bold text-slate-900">{startIndex + 1}</span>–
            <span className="font-bold text-slate-900">{endIndex}</span> of{" "}
            <span className="font-bold text-slate-900">{filteredProducts.length}</span> products
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {/* Previous */}
              <button
                onClick={() => handlePageChange(safeCurrentPage - 1)}
                disabled={safeCurrentPage <= 1}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-black/10 bg-white px-3.5 text-xs font-label-spec font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-sm"
                aria-label="Previous Page"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                <span className="hidden sm:inline">Prev</span>
              </button>

              {/* Page numbers */}
              {pageNumbers.map((p, idx) => {
                if (p === "...") {
                  return (
                    <span key={`dots-${idx}`} className="px-2 text-xs font-mono text-slate-400">
                      …
                    </span>
                  );
                }
                const isCurrent = p === safeCurrentPage;
                return (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p as number)}
                    className={`grid h-9 min-w-9 place-items-center rounded-full px-2 text-xs font-mono transition shadow-sm ${
                      isCurrent
                        ? "bg-secondary text-slate-950 font-bold border border-secondary shadow-md scale-105"
                        : "border border-black/10 bg-white text-slate-700 hover:bg-slate-100 hover:border-black/20"
                    }`}
                    aria-current={isCurrent ? "page" : undefined}
                  >
                    {p}
                  </button>
                );
              })}

              {/* Next */}
              <button
                onClick={() => handlePageChange(safeCurrentPage + 1)}
                disabled={safeCurrentPage >= totalPages}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-black/10 bg-white px-3.5 text-xs font-label-spec font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-sm"
                aria-label="Next Page"
              >
                <span className="hidden sm:inline">Next</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>
          )}

          {/* Items per page selector */}
          <div className="flex items-center gap-2 text-xs font-mono text-slate-600">
            <span>Per page:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                const val = Number(e.target.value);
                setItemsPerPage(val);
                setCurrentPage(1);
                updateUrlParams({ page: 1 });
              }}
              className="rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs font-mono text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 cursor-pointer"
            >
              <option value={12}>12</option>
              <option value={16}>16</option>
              <option value={24}>24</option>
              <option value={48}>48</option>
              <option value={filteredProducts.length}>All ({filteredProducts.length})</option>
            </select>
          </div>
        </div>
      )}

      {/* 7. Floating Sticky Quote List Drawer (when items are selected) */}
      <AnimatePresence>
        {quoteCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-xl rounded-full border border-black/15 bg-slate-900/95 px-5 py-3.5 text-white shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-slate-950 font-bold text-sm">
                  {quoteCount}
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-secondary">
                    {isIndia ? "Project RFQ List Active" : "Quote List Active"}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {quoteCount} {quoteCount === 1 ? "item" : "items"} selected for immediate pricing
                  </div>
                </div>
              </div>

              <Link
                href={routes.quote}
                className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2 text-xs font-label-spec font-bold uppercase tracking-wider text-slate-950 hover:bg-amber-400 transition-colors shadow"
              >
                <span>{isIndia ? "Review Project RFQ" : "View Quote List"}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
