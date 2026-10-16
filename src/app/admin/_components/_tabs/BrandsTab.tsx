"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { fetchBrands, updateAdminBrandApi, deleteAdminBrandApi } from "@/lib/api";
import { routes } from "@/lib/site";
import type { BrandDTO } from "@/lib/types";

interface Props {
  token: string;
}

export default function BrandsTab({ token }: Props) {
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Edit brand state
  const [editingBrand, setEditingBrand] = useState<BrandDTO | null>(null);
  const [editFormData, setEditFormData] = useState({
    displayName: "",
    description: "",
    website: "",
    showOnSite: true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Delete brand state
  const [deletingBrand, setDeletingBrand] = useState<BrandDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadBrands();
  }, []);

  async function loadBrands() {
    setIsLoading(true);
    const data = await fetchBrands();
    setBrands(data);
    setIsLoading(false);
  }

  const handleOpenEdit = (brand: BrandDTO) => {
    setEditingBrand(brand);
    setEditFormData({
      displayName: brand.displayName || "",
      description: brand.description || "",
      website: brand.website || "",
      showOnSite: !!brand.showOnSite,
    });
    setActionError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBrand) return;
    setIsSaving(true);
    setActionError(null);

    const payload = {
      displayName: editFormData.displayName.trim(),
      description: editFormData.description.trim(),
      website: editFormData.website.trim(),
      showOnSite: editFormData.showOnSite,
    };

    const res = await updateAdminBrandApi(token, editingBrand.id, payload);
    if (res.success && res.data) {
      setBrands((prev) =>
        prev.map((b) => (b.id === editingBrand.id ? { ...b, ...res.data } : b))
      );
      setEditingBrand(null);
    } else {
      setActionError(res.message || "Failed to update brand.");
    }
    setIsSaving(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingBrand) return;
    setIsDeleting(true);
    setActionError(null);

    const res = await deleteAdminBrandApi(token, deletingBrand.id);
    if (res.success) {
      setBrands((prev) => prev.filter((b) => b.id !== deletingBrand.id));
      setDeletingBrand(null);
    } else {
      setActionError(res.message || "Failed to delete brand.");
    }
    setIsDeleting(false);
  };

  const filteredBrands = brands.filter(
    (b) =>
      b.displayName.toLowerCase().includes(search.toLowerCase()) ||
      (b.description && b.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            Authorized Brands ({brands.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified manufacturer distributorships and dealer credentials.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-sm w-full">
          <input
            type="text"
            placeholder="Search brand name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
          />
        </div>
      </div>

      {/* Global Error Banner */}
      {actionError && (
        <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="material-symbols-outlined text-[16px] text-rose-500">error</span>
            {actionError}
          </span>
          <button onClick={() => setActionError(null)} className="text-rose-500 hover:text-rose-700">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Brands Grid / Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] animate-spin text-secondary">
              progress_activity
            </span>
            <span className="text-xs font-mono uppercase">Loading Brands...</span>
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-[48px] text-slate-300">verified</span>
            <p className="mt-2 text-sm text-slate-600 font-medium">
              {search.trim()
                ? "No brands found matching your search."
                : "No authorized brands found in the database."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Authorization Status</th>
                  <th className="p-4">Catalog Products</th>
                  <th className="p-4">Dealer Proof</th>
                  <th className="p-4">Website</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body-md">
                {filteredBrands.map((brand) => (
                  <tr key={brand.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs shrink-0 uppercase">
                          {brand.displayName.substring(0, 2)}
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
                          <span>Standard</span>
                        </span>
                      )}
                    </td>

                    <td className="p-4 font-mono font-bold text-slate-700">
                      {brand.productCount} SKUs
                    </td>

                    <td className="p-4">
                      {brand.dealerProof?.status === "verified" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-xs">
                          <span className="material-symbols-outlined text-[16px]">verified_user</span>
                          <span>Verified Certificate</span>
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
                        <button
                          onClick={() => handleOpenEdit(brand)}
                          title="Edit Brand"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          onClick={() => setDeletingBrand(brand)}
                          title="Delete Brand"
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                        <Link
                          href={routes.brand(brand.slug)}
                          target="_blank"
                          title="Preview Live Brand Page"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-secondary hover:border-secondary transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Brand Modal */}
      {editingBrand && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                  Edit Brand
                </h3>
                <span className="text-xs font-mono text-slate-400">ID: {editingBrand.id}</span>
              </div>
              <button
                onClick={() => setEditingBrand(null)}
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs font-body-md">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Brand Display Name *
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

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="brandShowOnSite"
                  checked={editFormData.showOnSite}
                  onChange={(e) => setEditFormData({ ...editFormData, showOnSite: e.target.checked })}
                  className="rounded border-slate-300 text-secondary focus:ring-secondary h-4 w-4"
                />
                <label htmlFor="brandShowOnSite" className="font-bold text-slate-700 cursor-pointer">
                  Authorized Stockist Partner (Visible on public marquee)
                </label>
              </div>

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

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingBrand(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                >
                  {isSaving && (
                    <span className="material-symbols-outlined text-[16px] animate-spin">
                      progress_activity
                    </span>
                  )}
                  <span>{isSaving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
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
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 flex items-center gap-1.5"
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
