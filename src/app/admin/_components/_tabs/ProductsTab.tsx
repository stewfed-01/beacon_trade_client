"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  fetchAllProducts,
  updateAdminProductStockApi,
  updateAdminProductApi,
  deleteAdminProductApi,
} from "@/lib/api";
import { routes } from "@/lib/site";
import type { ProductDTO } from "@/lib/types";

interface Props {
  token: string;
}

export default function ProductsTab({ token }: Props) {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Edit product state
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    code: "",
    quoteUnit: "",
    shortDescription: "",
    mainUse: "",
    status: "in_stock",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Delete product state
  const [deletingProduct, setDeletingProduct] = useState<ProductDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setIsLoading(true);
    const prods = await fetchAllProducts({ search: search.trim() || undefined });
    setProducts(prods);
    setIsLoading(false);
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadProducts();
  };

  const handleStockChange = async (productId: string, newStatus: any) => {
    setIsUpdating(true);
    const res = await updateAdminProductStockApi(token, productId, newStatus);
    if (res.success) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, stock: { ...p.stock, status: newStatus } } : p
        )
      );
    }
    setIsUpdating(false);
  };

  const handleOpenEdit = (prod: ProductDTO) => {
    setEditingProduct(prod);
    setEditFormData({
      name: prod.name || "",
      code: prod.code || "",
      quoteUnit: prod.quoteUnit || "pcs",
      shortDescription: prod.shortDescription || "",
      mainUse: prod.mainUse || "",
      status: prod.stock?.status || "in_stock",
    });
    setActionError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSaving(true);
    setActionError(null);

    const payload = {
      name: editFormData.name.trim(),
      code: editFormData.code.trim().toUpperCase(),
      quoteUnit: editFormData.quoteUnit.trim(),
      shortDescription: editFormData.shortDescription.trim(),
      mainUse: editFormData.mainUse.trim(),
      "stock.status": editFormData.status,
    };

    const res = await updateAdminProductApi(token, editingProduct.id, payload);
    if (res.success && res.data) {
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...p, ...res.data } : p))
      );
      setEditingProduct(null);
    } else {
      setActionError(res.message || "Failed to update product.");
    }
    setIsSaving(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    setActionError(null);

    const res = await deleteAdminProductApi(token, deletingProduct.id);
    if (res.success) {
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
    } else {
      setActionError(res.message || "Failed to delete product.");
    }
    setIsDeleting(false);
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.brandName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            Product Catalog &amp; Inventory ({products.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time stock status control, specifications, and catalog management.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-sm w-full">
          <input
            type="text"
            placeholder="Search code (e.g. DC-995) or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-secondary focus:outline-none focus:ring-1 focus:ring-secondary"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors shrink-0"
          >
            Search
          </button>
        </form>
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

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] animate-spin text-secondary">
              progress_activity
            </span>
            <span className="text-xs font-mono uppercase">Loading Catalog...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <span className="material-symbols-outlined text-[48px] text-slate-300">inventory_2</span>
            <p className="mt-2 text-sm text-slate-600 font-medium">
              {search.trim()
                ? "No products match your search."
                : "No products found in the database."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-4">SKU / Code</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Stock Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body-md">
                {filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-900">
                      {prod.code}
                    </td>

                    <td className="p-4 font-semibold text-slate-900 max-w-sm">
                      <div className="line-clamp-1">{prod.name}</div>
                      {prod.grade && (
                        <div className="text-[10px] text-slate-400 font-mono">{prod.grade}</div>
                      )}
                    </td>

                    <td className="p-4">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700 uppercase">
                        {prod.brandName}
                      </span>
                    </td>

                    <td className="p-4 text-slate-600 text-[11px]">
                      {prod.categoryName}
                    </td>

                    <td className="p-4">
                      <select
                        value={prod.stock.status}
                        disabled={isUpdating}
                        onChange={(e) => handleStockChange(prod.id, e.target.value)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-mono font-bold uppercase border bg-white focus:outline-none focus:ring-1 focus:ring-secondary ${
                          prod.stock.status === "in_stock"
                            ? "border-emerald-300 text-emerald-800 bg-emerald-50"
                            : prod.stock.status === "low_stock"
                            ? "border-amber-300 text-amber-800 bg-amber-50"
                            : prod.stock.status === "out_of_stock"
                            ? "border-rose-300 text-rose-800 bg-rose-50"
                            : "border-slate-300 text-slate-700"
                        }`}
                      >
                        <option value="in_stock">IN STOCK</option>
                        <option value="low_stock">LOW STOCK</option>
                        <option value="out_of_stock">OUT OF STOCK</option>
                        <option value="on_request">ON REQUEST</option>
                      </select>
                    </td>

                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(prod)}
                          title="Edit Product"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          onClick={() => setDeletingProduct(prod)}
                          title="Delete Product"
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                        <Link
                          href={routes.product(prod.categorySlug || "products", prod.slug)}
                          target="_blank"
                          title="Preview Live Page"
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

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                  Edit Product
                </h3>
                <span className="text-xs font-mono text-slate-400">ID: {editingProduct.id}</span>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs font-body-md">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    SKU / Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.code}
                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Order Unit
                  </label>
                  <input
                    type="text"
                    value={editFormData.quoteUnit}
                    placeholder="e.g. 600ml sausage, pcs, roll"
                    onChange={(e) => setEditFormData({ ...editFormData, quoteUnit: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Stock Status
                </label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs bg-white focus:border-secondary focus:outline-none"
                >
                  <option value="in_stock">IN STOCK</option>
                  <option value="low_stock">LOW STOCK</option>
                  <option value="out_of_stock">OUT OF STOCK</option>
                  <option value="on_request">ON REQUEST</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Main Use / Tagline
                </label>
                <input
                  type="text"
                  value={editFormData.mainUse}
                  placeholder="e.g. Structural glazing and curtain wall bonding"
                  onChange={(e) => setEditFormData({ ...editFormData, mainUse: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  value={editFormData.shortDescription}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, shortDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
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
      {deletingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 text-center">
            <div className="h-14 w-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-[32px]">warning</span>
            </div>
            <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
              Delete Product?
            </h3>
            <p className="text-xs text-slate-600 mt-2">
              Are you sure you want to permanently delete{" "}
              <strong className="text-slate-900">{deletingProduct.name}</strong> ({deletingProduct.code})?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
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
