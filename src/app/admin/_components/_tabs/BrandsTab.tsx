"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  fetchBrands,
  createAdminBrandApi,
  updateAdminBrandApi,
  deleteAdminBrandApi,
  uploadAssetApi,
  triggerRevalidation,
} from "@/lib/api";
import { routes } from "@/lib/site";
import type { BrandDTO } from "@/lib/types";
import BrandLogoImage from "@/components/BrandLogoImage";

interface Props {
  token: string;
}

export default function BrandsTab({ token }: Props) {
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Filter & Search states
  const [search, setSearch] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "authorized" | "standard">("all");
  const [proofFilter, setProofFilter] = useState<"all" | "verified" | "direct">("all");
  const [skuFilter, setSkuFilter] = useState<"all" | "has_skus" | "empty">("all");
  const [sortBy, setSortBy] = useState<"order" | "name_asc" | "name_desc" | "skus_desc" | "skus_asc">("order");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  // Close filter dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(event.target as Node)
      ) {
        setIsFilterDropdownOpen(false);
      }
    }
    if (isFilterDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFilterDropdownOpen]);

  // Active filter count (excluding search text)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (visibilityFilter !== "all") count++;
    if (proofFilter !== "all") count++;
    if (skuFilter !== "all") count++;
    if (sortBy !== "order") count++;
    return count;
  }, [visibilityFilter, proofFilter, skuFilter, sortBy]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(9);

  // Add Brand modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: "",
    displayName: "",
    description: "",
    website: "",
    aliases: "",
    sortOrder: 0,
    showOnSite: true,
    dealerProofStatus: "verified",
    dealerProofIssuedBy: "",
    dealerProofValidTill: "",
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certPreviewName, setCertPreviewName] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Edit brand state
  const [editingBrand, setEditingBrand] = useState<BrandDTO | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    displayName: "",
    description: "",
    website: "",
    aliases: "",
    sortOrder: 0,
    showOnSite: true,
    dealerProofStatus: "verified",
    dealerProofIssuedBy: "",
    dealerProofValidTill: "",
  });
  const [editLogoFile, setEditLogoFile] = useState<File | null>(null);
  const [editLogoPreview, setEditLogoPreview] = useState<string | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [editCertFile, setEditCertFile] = useState<File | null>(null);
  const [editCertPreviewName, setEditCertPreviewName] = useState<string | null>(null);
  const [existingCertUrl, setExistingCertUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Delete brand state
  const [deletingBrand, setDeletingBrand] = useState<BrandDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Feedback notifications
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadBrands();
  }, []);

  // Reset to first page when any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, visibilityFilter, proofFilter, skuFilter, sortBy, itemsPerPage]);

  async function loadBrands() {
    setIsLoading(true);
    const data = await fetchBrands();
    setBrands(data);
    setIsLoading(false);
  }

  // Handle logo file selection for new brand
  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // Handle certificate file selection (PDF or image)
  const handleCertSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCertFile(file);
      setCertPreviewName(file.name);
    }
  };

  // Reset add brand form
  const resetAddForm = () => {
    setAddFormData({
      name: "",
      displayName: "",
      description: "",
      website: "",
      aliases: "",
      sortOrder: 0,
      showOnSite: true,
      dealerProofStatus: "verified",
      dealerProofIssuedBy: "",
      dealerProofValidTill: "",
    });
    setLogoFile(null);
    setLogoPreview(null);
    setCertFile(null);
    setCertPreviewName(null);
  };

  // Clear all filters
  const resetFilters = () => {
    setSearch("");
    setVisibilityFilter("all");
    setProofFilter("all");
    setSkuFilter("all");
    setSortBy("order");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    visibilityFilter !== "all" ||
    proofFilter !== "all" ||
    skuFilter !== "all" ||
    sortBy !== "order";

  // Submit Add Brand
  const handleCreateBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFormData.name.trim()) {
      setActionError("Official Brand Name is required.");
      return;
    }

    setIsCreating(true);
    setActionError(null);
    setSuccessMessage(null);

    try {
      let uploadedLogoAsset: any = undefined;
      if (logoFile) {
        const logoRes = await uploadAssetApi(token, logoFile, "brands");
        if (logoRes.success && logoRes.mediaAsset) {
          uploadedLogoAsset = logoRes.mediaAsset;
        } else {
          throw new Error(logoRes.message || "Failed to upload brand logo to Cloudinary");
        }
      }

      let uploadedCertAsset: any = undefined;
      if (certFile) {
        const certRes = await uploadAssetApi(token, certFile, "certificates");
        if (certRes.success && certRes.fileAsset) {
          uploadedCertAsset = certRes.fileAsset;
        } else {
          throw new Error(certRes.message || "Failed to upload brand certificate to Cloudinary");
        }
      }

      const aliasesArray = addFormData.aliases
        ? addFormData.aliases
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const payload: Record<string, any> = {
        name: addFormData.name.trim(),
        displayName: addFormData.displayName.trim() || addFormData.name.trim(),
        description: addFormData.description.trim(),
        website: addFormData.website.trim(),
        aliases: aliasesArray,
        sortOrder: Number(addFormData.sortOrder) || 0,
        showOnSite: addFormData.showOnSite,
        logo: uploadedLogoAsset,
        dealerProof: {
          status: addFormData.dealerProofStatus,
          issuedBy: addFormData.dealerProofIssuedBy.trim() || undefined,
          validTill: addFormData.dealerProofValidTill
            ? new Date(addFormData.dealerProofValidTill).toISOString()
            : undefined,
          document: uploadedCertAsset,
        },
      };

      const res = await createAdminBrandApi(token, payload);
      if (res.success && res.data) {
        setBrands((prev) => [res.data, ...prev]);
        setSuccessMessage(`Brand "${res.data.displayName}" added successfully!`);
        setIsAddModalOpen(false);
        resetAddForm();
        triggerRevalidation([
          "/brands",
          `/brands/${res.data.slug}`,
          "/products",
          "/beacon-trade",
          "/beacon-trade-india",
        ]);
      } else {
        setActionError(res.message || "Failed to create brand.");
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to create brand.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenEdit = (brand: BrandDTO) => {
    setEditingBrand(brand);
    setEditFormData({
      name: brand.name || brand.displayName || "",
      displayName: brand.displayName || "",
      description: brand.description || "",
      website: brand.website || "",
      aliases: Array.isArray((brand as any).aliases) ? (brand as any).aliases.join(", ") : "",
      sortOrder: (brand as any).sortOrder || 0,
      showOnSite: !!brand.showOnSite,
      dealerProofStatus: brand.dealerProof?.status || "verified",
      dealerProofIssuedBy: brand.dealerProof?.issuedBy || "",
      dealerProofValidTill: brand.dealerProof?.validTill
        ? new Date(brand.dealerProof.validTill).toISOString().substring(0, 10)
        : "",
    });
    setExistingLogoUrl(brand.logoUrl || null);
    setEditLogoFile(null);
    setEditLogoPreview(null);
    setExistingCertUrl(brand.dealerProof?.documentUrl || null);
    setEditCertFile(null);
    setEditCertPreviewName(null);
    setActionError(null);
  };

  const handleEditLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditLogoFile(file);
      setEditLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleEditCertSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditCertFile(file);
      setEditCertPreviewName(file.name);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBrand) return;
    setIsSaving(true);
    setActionError(null);

    try {
      let uploadedLogoAsset: any = undefined;
      if (editLogoFile) {
        const logoRes = await uploadAssetApi(token, editLogoFile, "brands");
        if (logoRes.success && logoRes.mediaAsset) {
          uploadedLogoAsset = logoRes.mediaAsset;
        } else {
          throw new Error(logoRes.message || "Failed to upload brand logo to Cloudinary");
        }
      }

      let uploadedCertAsset: any = undefined;
      if (editCertFile) {
        const certRes = await uploadAssetApi(token, editCertFile, "certificates");
        if (certRes.success && certRes.fileAsset) {
          uploadedCertAsset = certRes.fileAsset;
        } else {
          throw new Error(certRes.message || "Failed to upload brand certificate to Cloudinary");
        }
      }

      const aliasesArray = editFormData.aliases
        ? editFormData.aliases
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const payload: Record<string, any> = {
        name: editFormData.name.trim(),
        displayName: editFormData.displayName.trim() || editFormData.name.trim(),
        description: editFormData.description.trim(),
        website: editFormData.website.trim(),
        aliases: aliasesArray,
        sortOrder: Number(editFormData.sortOrder) || 0,
        showOnSite: editFormData.showOnSite,
        dealerProof: {
          status: editFormData.dealerProofStatus,
          issuedBy: editFormData.dealerProofIssuedBy.trim() || undefined,
          validTill: editFormData.dealerProofValidTill
            ? new Date(editFormData.dealerProofValidTill).toISOString()
            : undefined,
        },
      };

      if (uploadedLogoAsset) {
        payload.logo = uploadedLogoAsset;
      }
      if (uploadedCertAsset) {
        payload.dealerProof.document = uploadedCertAsset;
      }

      const res = await updateAdminBrandApi(token, editingBrand.id, payload);
      if (res.success && res.data) {
        setBrands((prev) =>
          prev.map((b) => (b.id === editingBrand.id ? { ...b, ...res.data } : b))
        );
        const updatedSlug = res.data.slug || editingBrand.slug;
        setEditingBrand(null);
        setSuccessMessage(`Brand "${res.data.displayName}" updated successfully.`);
        triggerRevalidation([
          "/brands",
          `/brands/${updatedSlug}`,
          "/products",
          "/beacon-trade",
          "/beacon-trade-india",
        ]);
      } else {
        setActionError(res.message || "Failed to update brand.");
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to update brand.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingBrand) return;
    setIsDeleting(true);
    setActionError(null);

    const deletedSlug = deletingBrand.slug;

    const res = await deleteAdminBrandApi(token, deletingBrand.id);
    if (res.success) {
      setBrands((prev) => prev.filter((b) => b.id !== deletingBrand.id));
      setDeletingBrand(null);
      setSuccessMessage("Brand deleted successfully.");
      triggerRevalidation([
        "/brands",
        `/brands/${deletedSlug}`,
        "/products",
        "/beacon-trade",
        "/beacon-trade-india",
      ]);
    } else {
      setActionError(res.message || "Failed to delete brand.");
    }
    setIsDeleting(false);
  };

  // Filter and sort computation
  const filteredBrands = useMemo(() => {
    return brands
      .filter((b) => {
        // Search
        const query = search.toLowerCase().trim();
        if (query) {
          const matchName = b.displayName.toLowerCase().includes(query) || (b.name && b.name.toLowerCase().includes(query));
          const matchDesc = b.description && b.description.toLowerCase().includes(query);
          if (!matchName && !matchDesc) return false;
        }

        // Visibility
        if (visibilityFilter === "authorized" && !b.showOnSite) return false;
        if (visibilityFilter === "standard" && b.showOnSite) return false;

        // Dealer Proof
        if (proofFilter === "verified" && b.dealerProof?.status !== "verified") return false;
        if (proofFilter === "direct" && b.dealerProof?.status === "verified") return false;

        // SKU count
        if (skuFilter === "has_skus" && b.productCount <= 0) return false;
        if (skuFilter === "empty" && b.productCount > 0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name_asc") return a.displayName.localeCompare(b.displayName);
        if (sortBy === "name_desc") return b.displayName.localeCompare(a.displayName);
        if (sortBy === "skus_desc") return b.productCount - a.productCount;
        if (sortBy === "skus_asc") return a.productCount - b.productCount;
        return 0; // default order preserved
      });
  }, [brands, search, visibilityFilter, proofFilter, skuFilter, sortBy]);

  // Pagination calculations
  const totalItems = filteredBrands.length;
  const effectivePerPage = itemsPerPage === 999 ? totalItems : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(totalItems / effectivePerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * effectivePerPage;
  const paginatedBrands = filteredBrands.slice(startIndex, startIndex + effectivePerPage);

  return (
    <div>
      {/* Top Controls Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            Authorized Brands ({brands.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage manufacturer partnerships, dealer certificates, and public catalog visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View Toggle: Cards vs Table */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "cards"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Card View"
            >
              <span className="material-symbols-outlined text-[16px]">grid_view</span>
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "table"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Table View"
            >
              <span className="material-symbols-outlined text-[16px]">table_rows</span>
              <span>Table</span>
            </button>
          </div>

          {/* Add Brand Trigger Button */}
          <button
            type="button"
            onClick={() => {
              resetAddForm();
              setIsAddModalOpen(true);
              setActionError(null);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary-fixed-dim text-slate-950 text-xs font-label-spec font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow-md cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Add Brand</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR (Consolidated Single Filter Dropdown) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 sm:p-3 mb-6 shadow-xs">
        <div className="flex flex-row items-center justify-between gap-2 sm:gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[17px] text-slate-400">
              search
            </span>
            <input
              type="text"
              placeholder="Search name, aliases..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-8 py-2 text-xs focus:bg-white focus:border-secondary focus:outline-none transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                title="Clear search"
              >
                <span className="material-symbols-outlined text-[15px]">close</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* The Unified Filter Dropdown Trigger & Popover */}
            <div className="relative" ref={filterDropdownRef}>
              <button
                type="button"
                onClick={() => setIsFilterDropdownOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
                  isFilterDropdownOpen || activeFilterCount > 0
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300"
                }`}
                title="Filter options"
                aria-expanded={isFilterDropdownOpen}
              >
                <span className="material-symbols-outlined text-[17px]">
                  {activeFilterCount > 0 ? "filter_alt" : "tune"}
                </span>
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 text-[10px] font-bold rounded-full bg-secondary text-slate-950">
                    {activeFilterCount}
                  </span>
                )}
                <span className={`material-symbols-outlined text-[16px] transition-transform duration-200 ${isFilterDropdownOpen ? "rotate-180" : ""}`}>
                  expand_more
                </span>
              </button>

              {/* Filter Options Dropdown Popover */}
              {isFilterDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] max-w-[380px] sm:max-w-[440px] bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {/* Dropdown Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-slate-700">tune</span>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                        Filter Brands
                      </h4>
                      {activeFilterCount > 0 && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary/20 text-slate-900 font-bold">
                          {activeFilterCount} active
                        </span>
                      )}
                    </div>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">refresh</span>
                        <span>Reset All</span>
                      </button>
                    )}
                  </div>

                  {/* Filter Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[65vh] overflow-y-auto pr-1">
                    {/* Visibility Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Visibility
                      </label>
                      <select
                        value={visibilityFilter}
                        onChange={(e) => setVisibilityFilter(e.target.value as any)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="all">All Visibility</option>
                        <option value="authorized">🟢 Authorized (Live)</option>
                        <option value="standard">⚪ Standard (Hidden)</option>
                      </select>
                    </div>

                    {/* Dealer Proof Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Dealer Proof
                      </label>
                      <select
                        value={proofFilter}
                        onChange={(e) => setProofFilter(e.target.value as any)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="all">All Proofs</option>
                        <option value="verified">📜 Verified Certificate</option>
                        <option value="direct">Direct Supply Only</option>
                      </select>
                    </div>

                    {/* SKU Count Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Catalog Count
                      </label>
                      <select
                        value={skuFilter}
                        onChange={(e) => setSkuFilter(e.target.value as any)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="all">All Counts</option>
                        <option value="has_skus">Has Products (&gt;0)</option>
                        <option value="empty">No Products (0)</option>
                      </select>
                    </div>

                    {/* Sort Selector */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Sort Order
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="order">Default Order</option>
                        <option value="name_asc">Name: A to Z</option>
                        <option value="name_desc">Name: Z to A</option>
                        <option value="skus_desc">Most Products</option>
                        <option value="skus_asc">Fewest Products</option>
                      </select>
                    </div>
                  </div>

                  {/* Dropdown Footer Actions */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                    <span className="text-[11px] font-mono text-slate-500">
                      Matches <strong className="text-slate-900">{totalItems}</strong> brands
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsFilterDropdownOpen(false)}
                      className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold tracking-wider transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Results count indicator */}
            <div className="hidden sm:flex items-center text-[11px] font-mono text-slate-500 pl-2 border-l border-slate-200 shrink-0">
              <span>
                Showing <strong className="text-slate-900">{paginatedBrands.length}</strong> of{" "}
                <strong className="text-slate-900">{totalItems}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Active Filter Chips Bar */}
        {(activeFilterCount > 0 || search.trim()) && (
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-slate-100 text-[11px]">
            <span className="text-slate-400 font-mono text-[10px] uppercase font-bold mr-1">
              Active:
            </span>

            {search.trim() && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-medium">
                <span>Search: &ldquo;{search}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove search"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {visibilityFilter !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
                <span>
                  Visibility: {visibilityFilter === "authorized" ? "Authorized (Live)" : "Standard (Hidden)"}
                </span>
                <button
                  type="button"
                  onClick={() => setVisibilityFilter("all")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove visibility filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {proofFilter !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-medium">
                <span>
                  Proof: {proofFilter === "verified" ? "Verified Certificate" : "Direct Supply"}
                </span>
                <button
                  type="button"
                  onClick={() => setProofFilter("all")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove proof filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {skuFilter !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-900 border border-indigo-200 font-medium">
                <span>
                  Catalog: {skuFilter === "has_skus" ? "Has Products" : "No Products"}
                </span>
                <button
                  type="button"
                  onClick={() => setSkuFilter("all")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove catalog filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {sortBy !== "order" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-medium">
                <span>
                  Sort:{" "}
                  {sortBy === "name_asc"
                    ? "Name A-Z"
                    : sortBy === "name_desc"
                    ? "Name Z-A"
                    : sortBy === "skus_desc"
                    ? "Most Products"
                    : "Fewest Products"}
                </span>
                <button
                  type="button"
                  onClick={() => setSortBy("order")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Reset sort order"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={resetFilters}
              className="text-slate-500 hover:text-rose-600 font-bold ml-1 text-[11px] underline cursor-pointer transition-colors"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Action Messages */}
      {actionError && (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[16px] text-rose-500">error</span>
            {actionError}
          </span>
          <button onClick={() => setActionError(null)} className="text-rose-500 hover:text-rose-700 cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[16px] text-emerald-600">check_circle</span>
            {successMessage}
          </span>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-500 hover:text-emerald-700 cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {isLoading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center text-slate-400 flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-[36px] animate-spin text-secondary">
            progress_activity
          </span>
          <span className="text-xs font-mono uppercase tracking-wider">Loading Brands...</span>
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400">
          <span className="material-symbols-outlined text-[48px] text-slate-300">verified</span>
          <p className="mt-2 text-sm text-slate-600 font-medium">
            No brands found matching your current filter criteria.
          </p>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="mt-3 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : viewMode === "cards" ? (
        /* ================= CARDS VIEW ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedBrands.map((brand) => (
            <div
              key={brand.id}
              className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Card Top: Logo / Avatar + Badges */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                      <BrandLogoImage
                        brandName={brand.displayName}
                        brandSlug={brand.slug}
                        cloudinaryUrl={brand.logoUrl}
                        className="h-full w-full object-contain"
                        fallbackTextClassName="font-bold text-xs uppercase text-slate-800"
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug">
                        {brand.displayName}
                      </h3>
                      {brand.name && brand.name !== brand.displayName && (
                        <p className="text-[11px] text-slate-400 font-mono">{brand.name}</p>
                      )}
                    </div>
                  </div>

                  {brand.showOnSite ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>Live</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-slate-100 text-slate-600 shrink-0">
                      <span>Hidden</span>
                    </span>
                  )}
                </div>

                {/* Description snippet */}
                {brand.description && (
                  <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                    {brand.description}
                  </p>
                )}

                {/* Dealer Proof & SKU Info Pill */}
                <div className="space-y-2 mb-5">
                  <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-mono text-[11px]">Catalog SKUs</span>
                    <span className="font-mono font-bold text-slate-900">{brand.productCount} Products</span>
                  </div>

                  <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-mono text-[11px]">Dealer Proof</span>
                    {brand.dealerProof?.documentUrl ? (
                      <a
                        href={brand.dealerProof.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold text-[11px]"
                      >
                        <span className="material-symbols-outlined text-[14px]">description</span>
                        <span>View Certificate</span>
                      </a>
                    ) : brand.dealerProof?.status === "verified" ? (
                      <span className="text-emerald-600 font-bold text-[11px]">Verified</span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Direct Supply</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Footer: Website Link & Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {brand.website ? (
                  <a
                    href={brand.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-secondary hover:underline font-mono text-[11px] inline-flex items-center gap-0.5"
                  >
                    <span>Website</span>
                    <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                  </a>
                ) : (
                  <span className="text-slate-300 text-xs font-mono">—</span>
                )}

                <div className="flex items-center gap-1.5">
                  <Link
                    href={routes.brand(brand.slug)}
                    target="_blank"
                    title="View Public Catalog Page"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(brand)}
                    title="Edit Brand"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingBrand(brand)}
                    title="Delete Brand"
                    className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ================= TABLE VIEW ================= */
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Visibility</th>
                  <th className="p-4">Catalog SKUs</th>
                  <th className="p-4">Dealer Certificate</th>
                  <th className="p-4">Website</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body-md">
                {paginatedBrands.map((brand) => (
                  <tr key={brand.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-slate-50 border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          <BrandLogoImage
                            brandName={brand.displayName}
                            brandSlug={brand.slug}
                            cloudinaryUrl={brand.logoUrl}
                            className="h-full w-full object-contain"
                            fallbackTextClassName="font-bold text-[10px] uppercase text-slate-800"
                          />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{brand.displayName}</div>
                          {brand.name && brand.name !== brand.displayName && (
                            <div className="text-[10px] text-slate-400 font-mono">{brand.name}</div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      {brand.showOnSite ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>Authorized</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-slate-100 text-slate-600">
                          <span>Hidden</span>
                        </span>
                      )}
                    </td>

                    <td className="p-4 font-mono font-bold text-slate-700">
                      {brand.productCount} SKUs
                    </td>

                    <td className="p-4">
                      {brand.dealerProof?.documentUrl ? (
                        <a
                          href={brand.dealerProof.documentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold text-xs"
                        >
                          <span className="material-symbols-outlined text-[16px]">description</span>
                          <span>PDF Proof</span>
                        </a>
                      ) : brand.dealerProof?.status === "verified" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-xs">
                          <span className="material-symbols-outlined text-[16px]">verified_user</span>
                          <span>Verified</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">Direct Supply</span>
                      )}
                    </td>

                    <td className="p-4">
                      {brand.website ? (
                        <a
                          href={brand.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-secondary hover:underline font-mono text-[11px] inline-flex items-center gap-0.5"
                        >
                          <span>Official Site</span>
                          <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                        </a>
                      ) : (
                        <span className="text-slate-400 text-xs font-mono">—</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={routes.brand(brand.slug)}
                          target="_blank"
                          title="Preview Public Page"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">visibility</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(brand)}
                          title="Edit Brand"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingBrand(brand)}
                          title="Delete Brand"
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= PAGINATION CONTROLS ================= */}
      {!isLoading && filteredBrands.length > 0 && (
        <div className="mt-6 p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          {/* Per Page Selector & Summary */}
          <div className="flex items-center gap-3 text-xs font-mono text-slate-600">
            <span>Show</span>
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:border-secondary cursor-pointer"
            >
              <option value={9}>9 / page</option>
              <option value={18}>18 / page</option>
              <option value={36}>36 / page</option>
              <option value={999}>All ({totalItems})</option>
            </select>
            <span className="text-slate-400">|</span>
            <span>
              Showing {startIndex + 1}–{Math.min(startIndex + effectivePerPage, totalItems)} of {totalItems}
            </span>
          </div>

          {/* Page Buttons */}
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={validCurrentPage <= 1}
                className="h-8 w-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Previous Page"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - validCurrentPage) <= 1)
                .map((pageNum, idx, arr) => {
                  const prev = arr[idx - 1];
                  const showEllipsis = prev && pageNum - prev > 1;
                  return (
                    <React.Fragment key={pageNum}>
                      {showEllipsis && <span className="px-1 text-xs text-slate-400 font-mono">…</span>}
                      <button
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`h-8 min-w-[32px] px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                          validCurrentPage === pageNum
                            ? "bg-slate-900 text-white shadow-xs"
                            : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    </React.Fragment>
                  );
                })}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={validCurrentPage >= totalPages}
                className="h-8 w-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Next Page"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================= ADD BRAND MODAL ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 my-8 relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">verified</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                    Add Authorized Brand
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Register a new manufacturer brand with Cloudinary logo &amp; certificate
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateBrand} className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Official Internal Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. McCoy Soudal"
                    value={addFormData.name}
                    onChange={(e) => setAddFormData({ ...addFormData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Visitor Display Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Soudal &amp; McCoy"
                    value={addFormData.displayName}
                    onChange={(e) => setAddFormData({ ...addFormData, displayName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Website URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={addFormData.website}
                    onChange={(e) => setAddFormData({ ...addFormData, website: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={addFormData.sortOrder}
                    onChange={(e) => setAddFormData({ ...addFormData, sortOrder: Number(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Search Aliases (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. soudal, mccoy, silirub, soudabond"
                  value={addFormData.aliases}
                  onChange={(e) => setAddFormData({ ...addFormData, aliases: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              {/* CLOUDINARY LOGO UPLOAD */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Brand Logo (Cloudinary)</span>
                  <span className="text-[10px] text-slate-400 font-mono">PNG, JPG, SVG, WebP</span>
                </label>
                <div className="flex items-center gap-3">
                  {logoPreview ? (
                    <div className="relative h-14 w-14 rounded-xl border border-slate-300 p-1 bg-white flex items-center justify-center overflow-hidden shrink-0">
                      <img src={logoPreview} alt="Preview" className="h-full w-full object-contain" />
                      <button
                        type="button"
                        onClick={() => {
                          setLogoFile(null);
                          setLogoPreview(null);
                        }}
                        className="absolute top-0.5 right-0.5 bg-rose-600 text-white rounded-full h-4 w-4 flex items-center justify-center text-[10px]"
                        title="Remove logo"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="h-14 w-14 rounded-xl border border-dashed border-slate-300 bg-white flex items-center justify-center text-slate-400 shrink-0">
                      <span className="material-symbols-outlined text-[24px]">add_photo_alternate</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoSelect}
                    className="text-xs file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer"
                  />
                </div>
              </div>

              {/* CLOUDINARY CERTIFICATE UPLOAD */}
              <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80">
                <label className="block font-bold text-amber-950 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Dealer Authorization Certificate (Cloudinary)</span>
                  <span className="text-[10px] text-amber-700 font-mono">PDF or Scanned Doc</span>
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2.5">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-800 uppercase block mb-1">
                      Certificate Issued By
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. McCoy Soudal India Pvt Ltd"
                      value={addFormData.dealerProofIssuedBy}
                      onChange={(e) => setAddFormData({ ...addFormData, dealerProofIssuedBy: e.target.value })}
                      className="w-full rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs focus:border-secondary focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-800 uppercase block mb-1">
                      Valid Till Date
                    </span>
                    <input
                      type="date"
                      value={addFormData.dealerProofValidTill}
                      onChange={(e) => setAddFormData({ ...addFormData, dealerProofValidTill: e.target.value })}
                      className="w-full rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs font-mono focus:border-secondary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {certPreviewName ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 font-mono text-[11px]">
                      <span className="material-symbols-outlined text-[16px] text-amber-600">picture_as_pdf</span>
                      <span className="truncate max-w-[180px]">{certPreviewName}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCertFile(null);
                          setCertPreviewName(null);
                        }}
                        className="text-rose-500 font-bold ml-1 hover:text-rose-700 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ) : null}
                  <input
                    type="file"
                    accept=".pdf,application/pdf,image/*"
                    onChange={handleCertSelect}
                    className="text-xs file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-amber-600 file:text-white hover:file:bg-amber-700 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="addBrandShowOnSite"
                  checked={addFormData.showOnSite}
                  onChange={(e) => setAddFormData({ ...addFormData, showOnSite: e.target.checked })}
                  className="rounded border-slate-300 text-secondary focus:ring-secondary h-4 w-4"
                />
                <label htmlFor="addBrandShowOnSite" className="font-bold text-slate-700 cursor-pointer">
                  Authorized Stockist Partner (Visible on public marquees &amp; brand filter)
                </label>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Brand Description
                </label>
                <textarea
                  rows={2}
                  value={addFormData.description}
                  onChange={(e) => setAddFormData({ ...addFormData, description: e.target.value })}
                  placeholder="Overview of products, warranty terms, and authorized supply..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={isCreating}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2 rounded-xl bg-secondary hover:bg-secondary-fixed-dim text-slate-950 font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  {isCreating && (
                    <span className="material-symbols-outlined text-[16px] animate-spin">
                      progress_activity
                    </span>
                  )}
                  <span>{isCreating ? "Uploading & Creating..." : "Create Brand"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT BRAND MODAL ================= */}
      {editingBrand && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div>
                <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                  Edit Brand: {editingBrand.displayName}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  Modify logo, dealer certificate, catalog visibility &amp; details
                </p>
              </div>
              <button
                onClick={() => setEditingBrand(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4 text-xs">
              {/* Brand Names */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Display Name (Public) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.displayName}
                    onChange={(e) => setEditFormData({ ...editFormData, displayName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Internal / Official Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              {/* Website URL & Sort Order */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Website URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={editFormData.website}
                    onChange={(e) => setEditFormData({ ...editFormData, website: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={editFormData.sortOrder}
                    onChange={(e) => setEditFormData({ ...editFormData, sortOrder: Number(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              {/* BRAND LOGO (CLOUDINARY) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Brand Logo (Cloudinary)</span>
                  <span className="text-[10px] text-slate-500 font-mono">PNG, WebP, SVG</span>
                </label>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Current / Preview Image Display */}
                  <div className="h-16 w-28 rounded-xl border border-slate-300 p-2 bg-white flex items-center justify-center shrink-0 overflow-hidden relative shadow-2xs">
                    {editLogoPreview ? (
                      <img src={editLogoPreview} alt="New Preview" className="h-full w-full object-contain" />
                    ) : existingLogoUrl ? (
                      <BrandLogoImage
                        brandName={editFormData.displayName}
                        brandSlug={editingBrand.slug}
                        cloudinaryUrl={existingLogoUrl}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-slate-400 font-mono">No Logo</span>
                    )}
                    {editLogoPreview && (
                      <span className="absolute top-0 right-0 bg-secondary text-slate-950 text-[8px] font-bold px-1 rounded-bl">
                        NEW
                      </span>
                    )}
                  </div>

                  {/* Upload controls */}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*,.svg"
                      onChange={handleEditLogoSelect}
                      className="text-xs file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      {editLogoPreview ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditLogoFile(null);
                            setEditLogoPreview(null);
                          }}
                          className="text-rose-600 hover:text-rose-800 font-bold underline cursor-pointer"
                        >
                          Cancel new file &amp; keep current logo
                        </button>
                      ) : (
                        "Upload a new logo to replace the existing one on Cloudinary."
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* DEALER PROOF & CERTIFICATE DOCUMENT */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200">
                <label className="block font-bold text-emerald-950 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Dealer Authorization Certificate (Cloudinary)</span>
                  <span className="text-[10px] text-emerald-700 font-mono">PDF Document or Image</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Proof Status
                    </label>
                    <select
                      value={editFormData.dealerProofStatus}
                      onChange={(e) => setEditFormData({ ...editFormData, dealerProofStatus: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono focus:border-secondary focus:outline-none cursor-pointer"
                    >
                      <option value="verified">📜 Verified Certificate</option>
                      <option value="direct">Direct Supply Only</option>
                      <option value="pending">🟡 Pending Verification</option>
                      <option value="none">None</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Issued By
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dow Chemical India"
                      value={editFormData.dealerProofIssuedBy}
                      onChange={(e) => setEditFormData({ ...editFormData, dealerProofIssuedBy: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-secondary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Valid Till
                    </label>
                    <input
                      type="date"
                      value={editFormData.dealerProofValidTill}
                      onChange={(e) => setEditFormData({ ...editFormData, dealerProofValidTill: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono focus:border-secondary focus:outline-none"
                    />
                  </div>
                </div>

                {/* Current Certificate + Upload New Certificate File */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-1 border-t border-emerald-100">
                  {editCertPreviewName ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-mono text-[11px]">
                      <span className="material-symbols-outlined text-[16px] text-emerald-600">file_present</span>
                      <span className="truncate max-w-[200px]">{editCertPreviewName}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditCertFile(null);
                          setEditCertPreviewName(null);
                        }}
                        className="text-rose-500 font-bold ml-1 hover:text-rose-700 cursor-pointer"
                        title="Remove"
                      >
                        ×
                      </button>
                    </div>
                  ) : existingCertUrl ? (
                    <a
                      href={existingCertUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 hover:text-emerald-700 font-mono text-[11px] transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px] text-emerald-600">verified</span>
                      <span>View Current Certificate</span>
                      <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                    </a>
                  ) : null}

                  <input
                    type="file"
                    accept=".pdf,application/pdf,image/*"
                    onChange={handleEditCertSelect}
                    className="text-xs file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-700 file:text-white hover:file:bg-emerald-800 cursor-pointer"
                  />
                </div>
              </div>

              {/* Public Visibility Toggle */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="brandShowOnSiteEdit"
                  checked={editFormData.showOnSite}
                  onChange={(e) => setEditFormData({ ...editFormData, showOnSite: e.target.checked })}
                  className="rounded border-slate-300 text-secondary focus:ring-secondary h-4 w-4"
                />
                <label htmlFor="brandShowOnSiteEdit" className="font-bold text-slate-700 cursor-pointer">
                  Authorized Stockist Partner (Visible on public marquees &amp; brand filter)
                </label>
              </div>

              {/* Aliases */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Search Aliases (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dow Corning, Dowsil, Dow Chemicals"
                  value={editFormData.aliases}
                  onChange={(e) => setEditFormData({ ...editFormData, aliases: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Brand Overview Description
                </label>
                <textarea
                  rows={3}
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  placeholder="Describe manufacturer authorization, warranty policies, etc."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              {/* Footer Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white py-2">
                <button
                  type="button"
                  onClick={() => setEditingBrand(null)}
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  {isSaving && (
                    <span className="material-symbols-outlined text-[16px] animate-spin">
                      progress_activity
                    </span>
                  )}
                  <span>{isSaving ? "Uploading & Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE BRAND CONFIRMATION MODAL ================= */}
      {deletingBrand && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 text-center">
            <div className="h-14 w-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[32px]">warning</span>
            </div>
            <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
              Delete Brand?
            </h3>
            <p className="text-xs text-slate-600 mt-2">
              Are you sure you want to permanently delete{" "}
              <strong className="text-slate-900">{deletingBrand.displayName}</strong>?
              {deletingBrand.productCount > 0 && (
                <span className="block mt-1 font-bold text-rose-700">
                  Note: This brand currently has {deletingBrand.productCount} associated products.
                </span>
              )}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingBrand(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 flex items-center gap-1.5 cursor-pointer"
              >
                {isDeleting && (
                  <span className="material-symbols-outlined text-[14px] animate-spin">
                    progress_activity
                  </span>
                )}
                <span>{isDeleting ? "Deleting..." : "Confirm Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
