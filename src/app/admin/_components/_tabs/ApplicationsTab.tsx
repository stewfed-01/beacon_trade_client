"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import {
  fetchAdminApplicationsApi,
  createAdminApplicationApi,
  updateAdminApplicationApi,
  deleteAdminApplicationApi,
  uploadAssetApi,
  fetchProductsPageData,
} from "@/lib/api";
import type { ApplicationDTO, ProductDTO } from "@/lib/types";

interface Props {
  token: string;
}

const UNIT_OPTIONS = [
  { value: "pcs", label: "Pieces (pcs)" },
  { value: "cartridge", label: "Cartridge (300ml)" },
  { value: "sausage", label: "Sausage (600ml)" },
  { value: "roll", label: "Roll" },
  { value: "box", label: "Box" },
  { value: "meter", label: "Meter (m)" },
  { value: "sqm", label: "Square Meter (sqm)" },
  { value: "set", label: "Complete Set" },
];

const ICONS: Record<string, string> = {
  "structural-glazing": "window",
  "acp-cladding": "domain",
  "windows-and-doors": "sensor_window",
  "glass-doors": "sensor_door",
  roofing: "roofing",
};

interface ItemDraft {
  id?: string;
  label?: string;
  productId: string;
  categoryId?: string;
  quantity: number;
  unit: string;
  optional: boolean;
  note: string;
  searchQuery?: string;
  isSearchingProduct?: boolean;
  product?: any;
}

export default function ApplicationsTab({ token }: Props) {
  const [applications, setApplications] = useState<ApplicationDTO[]>([]);
  const [availableProducts, setAvailableProducts] = useState<ProductDTO[]>([]);
  const [availableCategories, setAvailableCategories] = useState<{ id?: string; name: string; slug: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Filter states
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  // Notifications
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pasteNotification, setPasteNotification] = useState<string | null>(null);

  // Add Application Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: "",
    slug: "",
    summary: "",
    description: "",
    sortOrder: 0,
    isActive: true,
    showSealantHelper: false,
  });
  const [addImageFile, setAddImageFile] = useState<File | null>(null);
  const [addImagePreview, setAddImagePreview] = useState<string | null>(null);
  const [addItems, setAddItems] = useState<ItemDraft[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  // Edit Application Modal state
  const [editingApplication, setEditingApplication] = useState<ApplicationDTO | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    slug: "",
    summary: "",
    description: "",
    sortOrder: 0,
    isActive: true,
    showSealantHelper: false,
  });
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [editItems, setEditItems] = useState<ItemDraft[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Delete modal state
  const [deletingApplication, setDeletingApplication] = useState<ApplicationDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // File input refs
  const addFileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    setActionError(null);
    try {
      const [appsRes, prodData] = await Promise.all([
        fetchAdminApplicationsApi(token, { all: true }),
        fetchProductsPageData(),
      ]);

      if (appsRes.success) {
        setApplications(appsRes.data);
      } else {
        setActionError(appsRes.message || "Failed to load applications from database.");
      }

      setAvailableProducts(prodData.searchIndex || prodData.popular || []);
      setAvailableCategories(prodData.categories || []);
    } catch (err: any) {
      setActionError(err.message || "Failed to connect to backend server.");
    } finally {
      setIsLoading(false);
    }
  }

  // Filtered applications
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        !search.trim() ||
        app.name.toLowerCase().includes(search.toLowerCase()) ||
        app.slug.toLowerCase().includes(search.toLowerCase()) ||
        (app.summary && app.summary.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && app.isActive !== false) ||
        (statusFilter === "inactive" && app.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  // Clipboard Paste Handler (supports Ctrl+V anywhere when a modal is open)
  const handlePasteImage = useCallback(
    (e: React.ClipboardEvent | ClipboardEvent, isEditMode: boolean = true) => {
      const clipboardData =
        (e as React.ClipboardEvent).clipboardData || (window.event as any)?.clipboardData;
      if (!clipboardData) return;

      const items = Array.from(clipboardData.items || []);
      const imageItem = items.find((item: any) => item.type && item.type.startsWith("image/"));

      if (imageItem) {
        e.preventDefault();
        const blob = (imageItem as any).getAsFile();
        if (blob) {
          const ext = blob.type.split("/")[1] || "png";
          const file = new File([blob], `app_hero_${Date.now()}.${ext}`, { type: blob.type });

          if (isEditMode) {
            setEditImageFile(file);
            setEditImagePreview(URL.createObjectURL(file));
          } else {
            setAddImageFile(file);
            setAddImagePreview(URL.createObjectURL(file));
          }

          setPasteNotification("📋 Image pasted from clipboard!");
          setTimeout(() => setPasteNotification(null), 3000);
        }
      }
    },
    []
  );

  // Global paste event listener
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      if (editingApplication) {
        handlePasteImage(e, true);
      } else if (isAddModalOpen) {
        handlePasteImage(e, false);
      }
    };
    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, [editingApplication, isAddModalOpen, handlePasteImage]);

  // Click-to-paste button using navigator.clipboard
  const handlePasteButtonClick = async (isEditMode: boolean = true) => {
    try {
      if (!navigator.clipboard?.read) {
        setActionError("Direct clipboard access not allowed by browser. Please press Ctrl + V on this modal.");
        return;
      }
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        for (const type of item.types) {
          if (type.startsWith("image/")) {
            const blob = await item.getType(type);
            const ext = type.split("/")[1] || "png";
            const file = new File([blob], `app_hero_${Date.now()}.${ext}`, { type });

            if (isEditMode) {
              setEditImageFile(file);
              setEditImagePreview(URL.createObjectURL(file));
            } else {
              setAddImageFile(file);
              setAddImagePreview(URL.createObjectURL(file));
            }
            setPasteNotification("📋 Image pasted from clipboard!");
            setTimeout(() => setPasteNotification(null), 3000);
            return;
          }
        }
      }
      setActionError("No image found in clipboard. Copy an image first, then paste.");
    } catch {
      setActionError("Direct clipboard read blocked by browser permissions. Please press Ctrl + V to paste.");
    }
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    setAddFormData({
      name: "",
      slug: "",
      summary: "",
      description: "",
      sortOrder: applications.length,
      isActive: true,
      showSealantHelper: false,
    });
    setAddImageFile(null);
    setAddImagePreview(null);
    setAddItems([
      {
        label: "",
        productId: "",
        categoryId: "",
        quantity: 1,
        unit: "pcs",
        optional: false,
        note: "",
        searchQuery: "",
      },
    ]);
    setActionError(null);
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (app: ApplicationDTO) => {
    setEditingApplication(app);
    setEditFormData({
      name: app.name,
      slug: app.slug,
      summary: app.summary || "",
      description: app.description || "",
      sortOrder: typeof app.sortOrder === "number" ? app.sortOrder : 0,
      isActive: app.isActive !== false,
      showSealantHelper: !!app.showSealantHelper,
    });
    setExistingImageUrl(app.imageUrl || null);
    setEditImageFile(null);
    setEditImagePreview(null);

    // Map items
    const mappedItems: ItemDraft[] = (app.items || []).map((it) => ({
      id: it.id,
      label: it.label || (typeof it.product === "object" ? it.product?.name : ""),
      productId: it.product?.id || (typeof it.product === "string" ? it.product : ""),
      categoryId: it.category?.id || (typeof it.category === "string" ? it.category : ""),
      quantity: it.quantity || 1,
      unit: it.unit || "pcs",
      optional: !!it.optional,
      note: it.note || "",
      searchQuery: "",
      product: typeof it.product === "object" ? it.product : undefined,
    }));
    setEditItems(mappedItems.length > 0 ? mappedItems : []);
    setActionError(null);
  };

  // Save new Application
  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFormData.name.trim()) {
      setActionError("Solution / Application name is required.");
      return;
    }

    setIsCreating(true);
    setActionError(null);

    try {
      let heroImageData: any = undefined;

      // Upload hero image to Cloudinary if provided
      if (addImageFile) {
        const uploadRes = await uploadAssetApi(token, addImageFile, "applications");
        if (uploadRes.success && uploadRes.asset) {
          heroImageData = {
            url: uploadRes.asset.url,
            key: uploadRes.asset.key || uploadRes.asset.public_id,
            alt: addFormData.name.trim(),
          };
        } else {
          throw new Error(uploadRes.message || "Failed to upload hero image to Cloudinary.");
        }
      }

      const sanitizedItems = addItems
        .filter((it) => it.productId || it.categoryId || it.label?.trim())
        .map((it) => {
          const linkedProd = availableProducts.find((p) => p.id === it.productId) || it.product;
          const linkedCat = availableCategories.find((c) => (c.id || c.slug) === it.categoryId);
          const itemLabel = it.label?.trim() || linkedProd?.name || linkedCat?.name || "Material Item";
          return {
            label: itemLabel,
            product: it.productId || undefined,
            category: it.categoryId || undefined,
            quantity: Number(it.quantity) || 1,
            unit: it.unit || "pcs",
            optional: !!it.optional,
            note: it.note?.trim() || undefined,
          };
        });

      const payload = {
        name: addFormData.name.trim(),
        slug: addFormData.slug.trim() || undefined,
        summary: addFormData.summary.trim() || undefined,
        description: addFormData.description.trim() || undefined,
        sortOrder: Number(addFormData.sortOrder) || 0,
        isActive: addFormData.isActive,
        showSealantHelper: addFormData.showSealantHelper,
        image: heroImageData,
        items: sanitizedItems,
      };

      const res = await createAdminApplicationApi(token, payload);
      if (res.success && res.data) {
        setApplications((prev) => [...prev, res.data!]);
        setIsAddModalOpen(false);
        setSuccessMessage(`Solution "${res.data.name}" added successfully.`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        setActionError(res.message || "Failed to create application.");
      }
    } catch (err: any) {
      setActionError(err.message || "An error occurred while creating the application.");
    } finally {
      setIsCreating(false);
    }
  };

  // Save Edit Application
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApplication) return;
    if (!editFormData.name.trim()) {
      setActionError("Solution / Application name is required.");
      return;
    }

    setIsSaving(true);
    setActionError(null);

    try {
      let heroImageData: any = undefined;

      if (editImageFile) {
        // Upload new replacement image
        const uploadRes = await uploadAssetApi(token, editImageFile, "applications");
        if (uploadRes.success && uploadRes.asset) {
          heroImageData = {
            url: uploadRes.asset.url,
            key: uploadRes.asset.key || uploadRes.asset.public_id,
            alt: editFormData.name.trim(),
          };
        } else {
          throw new Error(uploadRes.message || "Failed to upload replacement hero image.");
        }
      } else if (existingImageUrl) {
        heroImageData = {
          url: existingImageUrl,
          key: editingApplication.image?.key,
          alt: editFormData.name.trim(),
        };
      } else {
        // Image was removed
        heroImageData = null;
      }

      const sanitizedItems = editItems
        .filter((it) => it.productId || it.categoryId || it.label?.trim())
        .map((it) => {
          const linkedProd = availableProducts.find((p) => p.id === it.productId) || it.product;
          const linkedCat = availableCategories.find((c) => (c.id || c.slug) === it.categoryId);
          const itemLabel = it.label?.trim() || linkedProd?.name || linkedCat?.name || "Material Item";
          return {
            id: it.id,
            label: itemLabel,
            product: it.productId || undefined,
            category: it.categoryId || undefined,
            quantity: Number(it.quantity) || 1,
            unit: it.unit || "pcs",
            optional: !!it.optional,
            note: it.note?.trim() || undefined,
          };
        });

      const payload = {
        name: editFormData.name.trim(),
        slug: editFormData.slug.trim() || undefined,
        summary: editFormData.summary.trim() || undefined,
        description: editFormData.description.trim() || undefined,
        sortOrder: Number(editFormData.sortOrder) || 0,
        isActive: editFormData.isActive,
        showSealantHelper: editFormData.showSealantHelper,
        image: heroImageData,
        items: sanitizedItems,
      };

      const res = await updateAdminApplicationApi(token, editingApplication.id, payload);
      if (res.success && res.data) {
        setApplications((prev) =>
          prev.map((app) => (app.id === editingApplication.id ? res.data! : app))
        );
        setEditingApplication(null);
        setSuccessMessage(`Solution "${res.data.name}" updated successfully.`);
        setTimeout(() => setSuccessMessage(null), 4000);
      } else {
        setActionError(res.message || "Failed to update application.");
      }
    } catch (err: any) {
      setActionError(err.message || "An error occurred while updating the application.");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Application
  const handleDeleteConfirm = async () => {
    if (!deletingApplication) return;
    setIsDeleting(true);
    setActionError(null);

    try {
      const res = await deleteAdminApplicationApi(token, deletingApplication.id);
      if (res.success) {
        setApplications((prev) => prev.filter((a) => a.id !== deletingApplication.id));
        setSuccessMessage(`Solution "${deletingApplication.name}" deleted successfully.`);
        setTimeout(() => setSuccessMessage(null), 4000);
        setDeletingApplication(null);
      } else {
        setActionError(res.message || "Failed to delete solution.");
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to delete solution.");
    } finally {
      setIsDeleting(false);
    }
  };

  // BOM Item Helper Functions
  const addItemRow = (isEdit: boolean) => {
    const newItem: ItemDraft = {
      label: "",
      productId: "",
      categoryId: "",
      quantity: 1,
      unit: "pcs",
      optional: false,
      note: "",
      searchQuery: "",
    };
    if (isEdit) {
      setEditItems((prev) => [...prev, newItem]);
    } else {
      setAddItems((prev) => [...prev, newItem]);
    }
  };

  const removeItemRow = (index: number, isEdit: boolean) => {
    if (isEdit) {
      setEditItems((prev) => prev.filter((_, i) => i !== index));
    } else {
      setAddItems((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const updateItemRow = (
    index: number,
    field: keyof ItemDraft,
    value: any,
    isEdit: boolean
  ) => {
    if (isEdit) {
      setEditItems((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], [field]: value };
        return next;
      });
    } else {
      setAddItems((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], [field]: value };
        return next;
      });
    }
  };

  const moveItemRow = (index: number, direction: "up" | "down", isEdit: boolean) => {
    const targetList = isEdit ? editItems : addItems;
    const targetSetter = isEdit ? setEditItems : setAddItems;

    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === targetList.length - 1) return;

    const newIndex = direction === "up" ? index - 1 : index + 1;
    const next = [...targetList];
    const [moved] = next.splice(index, 1);
    next.splice(newIndex, 0, moved);
    targetSetter(next);
  };

  // Select a product from suggestions
  const handleSelectProduct = (index: number, product: ProductDTO, isEdit: boolean) => {
    const targetSetter = isEdit ? setEditItems : setAddItems;
    targetSetter((prev) => {
      const next = [...prev];
      const current = next[index];

      // Auto-suggest default unit based on product code / category
      let autoUnit = current.unit || "pcs";
      const codeUpper = (product.code || "").toUpperCase();
      if (codeUpper.includes("VHB") || codeUpper.includes("TAPE")) {
        autoUnit = "roll";
      } else if (codeUpper.includes("995") || codeUpper.includes("789") || codeUpper.includes("SEAL")) {
        autoUnit = "cartridge";
      }

      next[index] = {
        ...current,
        productId: product.id,
        product: product,
        categoryId: "", // reset category if product selected
        label: product.name,
        unit: autoUnit,
        searchQuery: "",
        isSearchingProduct: false,
      };
      return next;
    });
  };

  // Render BOM Item Editor Row (Reusable for Add & Edit)
  const renderItemEditor = (item: ItemDraft, idx: number, isEdit: boolean) => {
    const selectedProd =
      availableProducts.find((p) => p.id === item.productId) ||
      (item.product && typeof item.product === "object" ? item.product : undefined);
    const selectedCat = availableCategories.find((c) => (c.id || c.slug) === item.categoryId);

    const query = (item.searchQuery || "").trim().toLowerCase();
    const filteredProdSuggestions = query
      ? availableProducts
          .filter(
            (p) =>
              p.name.toLowerCase().includes(query) ||
              p.code.toLowerCase().includes(query) ||
              (p.brandName && p.brandName.toLowerCase().includes(query))
          )
          .slice(0, 8)
      : [];

    return (
      <div
        key={idx}
        className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 relative hover:border-slate-300 transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-slate-900 text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
              {idx + 1}
            </span>
            <span className="font-mono text-xs font-bold text-slate-700">
              Material #{idx + 1}
            </span>
            {selectedProd && (
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]">check_circle</span>
                Linked to {selectedProd.code || selectedProd.name}
              </span>
            )}
            {!selectedProd && selectedCat && (
              <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px]">category</span>
                Category: {selectedCat.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => moveItemRow(idx, "up", isEdit)}
              disabled={idx === 0}
              className="h-6 w-6 rounded text-slate-400 hover:text-slate-800 disabled:opacity-20 flex items-center justify-center cursor-pointer"
              title="Move up"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
            </button>
            <button
              type="button"
              onClick={() => moveItemRow(idx, "down", isEdit)}
              disabled={idx === (isEdit ? editItems.length : addItems.length) - 1}
              className="h-6 w-6 rounded text-slate-400 hover:text-slate-800 disabled:opacity-20 flex items-center justify-center cursor-pointer"
              title="Move down"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
            </button>
            <button
              type="button"
              onClick={() => removeItemRow(idx, isEdit)}
              className="h-6 w-6 rounded text-rose-500 hover:bg-rose-100 flex items-center justify-center ml-1 cursor-pointer"
              title="Remove item"
            >
              <span className="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Linked Catalog Product Search Bar (Primary) */}
          <div className="sm:col-span-8">
            <label className="block text-[10px] font-mono uppercase font-bold text-slate-600 mb-1">
              Select Product <span className="text-secondary font-bold">(Search by name, code, or brand)</span>
            </label>

            {selectedProd ? (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-secondary/50 shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                    {selectedProd.images?.[0]?.url || selectedProd.imageUrl ? (
                      <img
                        src={selectedProd.images?.[0]?.url || selectedProd.imageUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-slate-400 text-[20px]">
                        inventory_2
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-900 block truncate">
                      {selectedProd.name}
                    </span>
                    <span className="text-[11px] font-mono text-secondary font-semibold">
                      {selectedProd.code} {selectedProd.brandName ? `• ${selectedProd.brandName}` : ""}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateItemRow(idx, "productId", "", isEdit);
                    updateItemRow(idx, "product", undefined, isEdit);
                    updateItemRow(idx, "searchQuery", "", isEdit);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold text-slate-600 cursor-pointer transition-colors shrink-0 ml-2"
                >
                  Change Product
                </button>
              </div>
            ) : (
              <div className="relative">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Search catalog (e.g. 995, 4991, Soudal, Enox, Dow)..."
                    value={item.searchQuery || ""}
                    onChange={(e) => {
                      updateItemRow(idx, "searchQuery", e.target.value, isEdit);
                      updateItemRow(idx, "isSearchingProduct", true, isEdit);
                    }}
                    onFocus={() => updateItemRow(idx, "isSearchingProduct", true, isEdit)}
                    className="w-full pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-secondary/50 font-medium"
                  />
                  {item.searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        updateItemRow(idx, "searchQuery", "", isEdit);
                        updateItemRow(idx, "isSearchingProduct", false, isEdit);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  )}
                </div>

                {/* Dropdown Suggestions */}
                {item.isSearchingProduct && filteredProdSuggestions.length > 0 && (
                  <div className="absolute z-30 left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-slate-200 max-h-56 overflow-y-auto divide-y divide-slate-100 p-1">
                    {filteredProdSuggestions.map((prod) => (
                      <div
                        key={prod.id}
                        onClick={() => handleSelectProduct(idx, prod, isEdit)}
                        className="p-2 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-8 w-8 rounded bg-slate-100 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                            {prod.images?.[0]?.url || prod.imageUrl ? (
                              <img
                                src={prod.images?.[0]?.url || prod.imageUrl}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="material-symbols-outlined text-slate-400 text-[16px]">
                                inventory_2
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-slate-900 block truncate">
                              {prod.name}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              {prod.code} {prod.brandName ? `• ${prod.brandName}` : ""}
                            </span>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono font-bold bg-secondary/20 text-slate-900 px-2.5 py-1 rounded-lg shrink-0">
                          Select
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Or Category Fallback (Optional) */}
          <div className="sm:col-span-4">
            <label className="block text-[10px] font-mono uppercase font-bold text-slate-500 mb-1">
              Or Whole Category <span className="text-slate-400">(Fallback)</span>
            </label>
            <select
              value={item.categoryId || ""}
              onChange={(e) => {
                const catId = e.target.value;
                const catObj = availableCategories.find((c) => (c.id || c.slug) === catId);
                updateItemRow(idx, "categoryId", catId, isEdit);
                if (catId) {
                  updateItemRow(idx, "productId", "", isEdit);
                  updateItemRow(idx, "product", undefined, isEdit);
                  updateItemRow(idx, "label", catObj?.name || "", isEdit);
                }
              }}
              className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-secondary/50 font-medium"
            >
              <option value="">-- No Category Fallback --</option>
              {availableCategories.map((c) => (
                <option key={c.id || c.slug} value={c.id || c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div className="sm:col-span-3">
            <label className="block text-[10px] font-mono uppercase font-bold text-slate-500 mb-1">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              value={item.quantity}
              onChange={(e) =>
                updateItemRow(idx, "quantity", Number(e.target.value) || 1, isEdit)
              }
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-center font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-secondary/50"
            />
          </div>

          {/* Unit */}
          <div className="sm:col-span-4">
            <label className="block text-[10px] font-mono uppercase font-bold text-slate-500 mb-1">
              Packaging Unit
            </label>
            <select
              value={item.unit}
              onChange={(e) => updateItemRow(idx, "unit", e.target.value, isEdit)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-secondary/50 font-medium"
            >
              {UNIT_OPTIONS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          {/* Optional Toggle */}
          <div className="sm:col-span-5 flex items-center pt-5">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={item.optional}
                onChange={(e) => updateItemRow(idx, "optional", e.target.checked, isEdit)}
                className="h-4 w-4 rounded text-secondary focus:ring-secondary accent-secondary"
              />
              <span>Optional Add-on</span>
            </label>
          </div>

          {/* Note / Specification */}
          <div className="sm:col-span-12">
            <input
              type="text"
              placeholder="Specification note (e.g. Meets ASTM C1184 structural specification for commercial curtain walls)"
              value={item.note}
              onChange={(e) => updateItemRow(idx, "note", e.target.value, isEdit)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-secondary/50"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
              Applications &amp; Solutions ({applications.length})
            </h2>
            <span className="rounded-full bg-secondary/20 text-secondary border border-secondary/30 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase">
              BOM Packages
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Engineered material sets (Structural Glazing, ACP Cladding, Windows &amp; Doors, Glass Doors, Roofing)
            powering one-tap contractor quotes on the public website.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Refresh Data button */}
          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="p-2 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
            title="Reload applications from database"
          >
            <span className={`material-symbols-outlined text-[18px] ${isLoading ? "animate-spin text-secondary" : ""}`}>
              refresh
            </span>
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-200/80 p-0.5 rounded-xl border border-slate-300">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                viewMode === "cards" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
              title="Card Grid View"
            >
              <span className="material-symbols-outlined text-[18px]">grid_view</span>
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                viewMode === "table" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
              title="Table View"
            >
              <span className="material-symbols-outlined text-[18px]">table_rows</span>
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>

          {/* Add Solution Button */}
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-label-spec text-xs uppercase font-bold tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary">add_circle</span>
            <span>Add Solution</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
            <span className="font-semibold">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {actionError && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-rose-600 text-[20px]">error</span>
            <span className="font-semibold">{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="text-rose-700 hover:text-rose-900"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search solutions by name, slug, or summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <span className="material-symbols-outlined text-[16px]">cancel</span>
            </button>
          )}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400 uppercase">Status:</span>
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            {(["all", "active", "inactive"] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  statusFilter === st
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between animate-pulse"
            >
              <div className="space-y-3">
                <div className="h-32 bg-slate-100 rounded-2xl" />
                <div className="h-5 bg-slate-100 rounded w-2/3" />
                <div className="h-4 bg-slate-100 rounded w-full" />
              </div>
              <div className="h-8 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State / Connection Error State */}
      {!isLoading && filteredApplications.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-lg mx-auto my-12 shadow-sm">
          {actionError ? (
            <div>
              <div className="h-16 w-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200">
                <span className="material-symbols-outlined text-[32px]">cloud_off</span>
              </div>
              <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900 mb-1">
                Unable to Load Solutions
              </h3>
              <p className="text-xs text-slate-600 mb-3">
                The database could not be reached. If you recently reconnected or your internet IP changed, please verify that your IP is whitelisted in MongoDB Atlas Network Access.
              </p>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-left font-mono text-[11px] text-slate-700 mb-5 break-words">
                <span className="font-bold text-rose-600">Error: </span>
                {actionError}
              </div>
              <button
                type="button"
                onClick={loadData}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 shadow-md"
              >
                <span className="material-symbols-outlined text-[16px] text-secondary">refresh</span>
                Retry Connection
              </button>
            </div>
          ) : (
            <div>
              <div className="h-16 w-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-[32px]">domain_disabled</span>
              </div>
              <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900 mb-1">
                No Solutions Found
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                {search || statusFilter !== "all"
                  ? "No applications matched your filter criteria."
                  : "No solutions exist yet in the database. Create the first one now!"}
              </p>
              {search || statusFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer inline-flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px] text-secondary">add_circle</span>
                  Add First Solution
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Grid Cards View */}
      {!isLoading && viewMode === "cards" && filteredApplications.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredApplications.map((app, index) => {
            const iconName = ICONS[app.slug] || "construction";
            return (
              <div
                key={app.id}
                className={`bg-white rounded-3xl border transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col overflow-hidden group ${
                  app.isActive !== false
                    ? "border-slate-200 hover:border-secondary/60"
                    : "border-dashed border-slate-300 bg-slate-50/50"
                }`}
              >
                {/* Hero Image / Header Banner */}
                <div className="relative h-44 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 overflow-hidden flex items-center justify-center">
                  {app.imageUrl ? (
                    <img
                      src={app.imageUrl}
                      alt={app.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-500 group-hover:text-secondary transition-colors">
                      <span className="material-symbols-outlined text-[54px] opacity-40">
                        {iconName}
                      </span>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        No Hero Image
                      </span>
                    </div>
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="rounded-lg bg-black/60 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono font-bold text-white border border-white/10 flex items-center gap-1">
                      <span>Order #{app.sortOrder ?? index}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {app.showSealantHelper && (
                        <span
                          className="rounded-lg bg-amber-500/90 text-slate-950 px-2 py-0.5 text-[10px] font-mono font-bold uppercase shadow-sm flex items-center gap-1"
                          title="Shows interactive 'Which sealant do I need?' helper"
                        >
                          <span className="material-symbols-outlined text-[13px]">help</span>
                          <span>Helper</span>
                        </span>
                      )}

                      {app.isActive !== false ? (
                        <span className="rounded-lg bg-emerald-500/90 text-white px-2 py-0.5 text-[10px] font-mono font-bold uppercase flex items-center gap-1 shadow-sm">
                          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="rounded-lg bg-slate-500/90 text-white px-2 py-0.5 text-[10px] font-mono font-bold uppercase">
                          Draft
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom Image Overlay Title */}
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                    <div>
                      <h3 className="font-headline-sm text-lg font-bold uppercase text-white drop-shadow-md">
                        {app.name}
                      </h3>
                      <span className="text-[11px] font-mono text-secondary drop-shadow">
                        /solutions#{app.slug}
                      </span>
                    </div>

                    <span className="rounded-full bg-white/20 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-mono font-bold text-white border border-white/20">
                      {app.items?.length || 0} items
                    </span>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {app.summary && (
                      <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
                        {app.summary}
                      </p>
                    )}

                    {/* BOM Items Preview */}
                    <div className="mt-2 pt-3 border-t border-slate-100">
                      <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block mb-2">
                        Bill of Materials Set ({app.items?.length || 0}):
                      </span>

                      {app.items && app.items.length > 0 ? (
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {app.items.slice(0, 4).map((it, idx) => (
                            <div
                              key={it.id || idx}
                              className="text-xs bg-slate-50 hover:bg-slate-100 p-2 rounded-xl border border-slate-100 flex items-center justify-between gap-2 transition-colors"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="h-5 w-5 rounded-full bg-secondary/20 text-secondary text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="font-medium text-slate-800 truncate text-[11px]">
                                  {it.label}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {it.optional && (
                                  <span className="text-[9px] font-mono uppercase bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded font-bold">
                                    Opt
                                  </span>
                                )}
                                <span className="text-[10px] font-mono text-slate-500 font-semibold">
                                  {it.quantity} {it.unit}
                                </span>
                              </div>
                            </div>
                          ))}
                          {app.items.length > 4 && (
                            <span className="text-[10px] font-mono text-slate-400 text-center block pt-1">
                              + {app.items.length - 4} more materials in set
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No items attached to this set.</p>
                      )}
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <Link
                      href={`/solutions#${app.slug}`}
                      target="_blank"
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                      <span>Live Set</span>
                    </Link>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEditModal(app)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                      >
                        <span className="material-symbols-outlined text-[15px] text-secondary">edit</span>
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => setDeletingApplication(app)}
                        className="h-8 w-8 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete Solution"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compact Table View */}
      {!isLoading && viewMode === "table" && filteredApplications.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-mono font-bold uppercase text-slate-500 tracking-wider">
                  <th className="py-3.5 px-4">Solution</th>
                  <th className="py-3.5 px-4">Slug</th>
                  <th className="py-3.5 px-4 text-center">Sort Order</th>
                  <th className="py-3.5 px-4 text-center">BOM Items</th>
                  <th className="py-3.5 px-4 text-center">Helper</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredApplications.map((app, idx) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Solution & Image */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-14 rounded-lg bg-slate-900 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                          {app.imageUrl ? (
                            <img
                              src={app.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="material-symbols-outlined text-slate-400 text-[20px]">
                              {ICONS[app.slug] || "construction"}
                            </span>
                          )}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block text-sm">
                            {app.name}
                          </span>
                          <span className="text-[11px] text-slate-500 line-clamp-1 max-w-xs">
                            {app.summary || "No summary"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Slug */}
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                      {app.slug}
                    </td>

                    {/* Sort Order */}
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-700">
                      #{app.sortOrder ?? idx}
                    </td>

                    {/* Items Count */}
                    <td className="py-3 px-4 text-center">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                        {app.items?.length || 0} items
                      </span>
                    </td>

                    {/* Sealant Helper */}
                    <td className="py-3 px-4 text-center">
                      {app.showSealantHelper ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-amber-600">
                          <span className="material-symbols-outlined text-[15px]">check</span>
                          <span>Yes</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-400">No</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center">
                      {app.isActive !== false ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase">
                          Draft
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/solutions#${app.slug}`}
                          target="_blank"
                          className="h-8 w-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                          title="View Live Set"
                        >
                          <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                        </Link>
                        <button
                          onClick={() => handleOpenEditModal(app)}
                          className="h-8 w-8 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                          title="Edit Solution"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          onClick={() => setDeletingApplication(app)}
                          className="h-8 w-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                          title="Delete Solution"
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

      {/* ========================================================================= */}
      {/* ADD SOLUTION MODAL                                                        */}
      {/* ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 my-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-secondary/20 text-slate-950 flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[22px]">domain_add</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-lg sm:text-xl font-bold uppercase text-slate-900">
                    Add New Solution / Application
                  </h3>
                  <p className="text-xs text-slate-500">
                    Configure material sets, bill of materials, and hero images
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveAdd} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {pasteNotification && (
                <div className="p-3 bg-secondary/20 border border-secondary/40 text-slate-900 rounded-xl text-xs font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">content_paste</span>
                  <span>{pasteNotification}</span>
                </div>
              )}

              {/* 1. BASIC INFORMATION */}
              <div>
                <h4 className="text-xs font-mono uppercase font-bold text-slate-400 mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">info</span>
                  <span>1. General Information</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Solution Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Structural Glazing, Curtain Wall Systems"
                      value={addFormData.name}
                      onChange={(e) => setAddFormData({ ...addFormData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Slug (URL anchor identifier)
                    </label>
                    <input
                      type="text"
                      placeholder="Auto-generated if empty (e.g. structural-glazing)"
                      value={addFormData.slug}
                      onChange={(e) => setAddFormData({ ...addFormData, slug: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Summary (Punchy 1-2 sentence overview for cards)
                    </label>
                    <input
                      type="text"
                      maxLength={300}
                      placeholder="e.g. Complete structural glazing package with high-performance silicone sealant and 3M VHB tape."
                      value={addFormData.summary}
                      onChange={(e) => setAddFormData({ ...addFormData, summary: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Detailed Technical Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Technical overview of application engineering, specifications, compatible joints, and testing standards..."
                      value={addFormData.description}
                      onChange={(e) => setAddFormData({ ...addFormData, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50 leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={addFormData.sortOrder}
                      onChange={(e) =>
                        setAddFormData({ ...addFormData, sortOrder: Number(e.target.value) || 0 })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    />
                  </div>

                  <div className="flex items-center gap-6 pt-5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addFormData.isActive}
                        onChange={(e) =>
                          setAddFormData({ ...addFormData, isActive: e.target.checked })
                        }
                        className="h-4 w-4 rounded text-secondary focus:ring-secondary accent-secondary"
                      />
                      <span className="text-xs font-semibold text-slate-800">Active on Live Website</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addFormData.showSealantHelper}
                        onChange={(e) =>
                          setAddFormData({ ...addFormData, showSealantHelper: e.target.checked })
                        }
                        className="h-4 w-4 rounded text-secondary focus:ring-secondary accent-secondary"
                      />
                      <span className="text-xs font-semibold text-slate-800">
                        Show Sealant Helper Tool
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* 2. HERO IMAGE (CLOUDINARY & CLIPBOARD PASTE) */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">image</span>
                    <span>2. Hero Image (Cloudinary &amp; Clipboard Paste)</span>
                  </h4>

                  <button
                    type="button"
                    onClick={() => handlePasteButtonClick(false)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    title="Paste copied screenshot or image from clipboard (or press Ctrl + V)"
                  >
                    <span className="material-symbols-outlined text-[16px]">content_paste</span>
                    <span>Paste Image (Ctrl + V)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  {/* Image Preview Box */}
                  <div className="h-40 bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 relative flex items-center justify-center group">
                    {addImagePreview ? (
                      <>
                        <img
                          src={addImagePreview}
                          alt="Hero Preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setAddImageFile(null);
                            setAddImagePreview(null);
                          }}
                          className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                          title="Remove image"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                      </>
                    ) : (
                      <div className="text-center p-4">
                        <span className="material-symbols-outlined text-slate-500 text-[40px] block mb-1">
                          add_photo_alternate
                        </span>
                        <span className="text-xs font-semibold text-slate-300 block">
                          No Hero Image Selected
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                          Select a file or press Ctrl + V
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="space-y-3">
                    <input
                      type="file"
                      ref={addFileInputRef}
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setAddImageFile(file);
                          setAddImagePreview(URL.createObjectURL(file));
                        }
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => addFileInputRef.current?.click()}
                      className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">upload_file</span>
                      <span>Browse Local Image</span>
                    </button>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 space-y-1">
                      <p className="font-semibold text-slate-700">Supported formats: WebP, PNG, JPG.</p>
                      <p>
                        Image is stored in Cloudinary under <code className="font-mono text-slate-800 font-bold">beacon-trade/applications</code>.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. BILL OF MATERIALS (BOM ITEMS) */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                      <span>3. Bill of Materials Set Items ({addItems.length})</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Materials packed into this solution set when contractor clicks &quot;Add All to Quote&quot;.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => addItemRow(false)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px] text-secondary">add</span>
                    <span>Add Material Item</span>
                  </button>
                </div>

                {addItems.length === 0 ? (
                  <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center">
                    <p className="text-xs text-slate-500 mb-2">No material items added to this solution yet.</p>
                    <button
                      type="button"
                      onClick={() => addItemRow(false)}
                      className="px-4 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      + Add First Item
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {addItems.map((item, idx) => renderItemEditor(item, idx, false))}
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isCreating ? (
                    <>
                      <span className="material-symbols-outlined text-[18px] animate-spin text-secondary">
                        progress_activity
                      </span>
                      <span>Creating Solution...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px] text-secondary">check_circle</span>
                      <span>Save &amp; Publish Solution</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT SOLUTION MODAL                                                       */}
      {/* ========================================================================= */}
      {editingApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 my-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-slate-900 text-secondary flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[22px]">edit</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-lg sm:text-xl font-bold uppercase text-slate-900">
                    Edit Solution: {editingApplication.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    ID: {editingApplication.id} • Slug: {editingApplication.slug}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingApplication(null)}
                className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveEdit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {pasteNotification && (
                <div className="p-3 bg-secondary/20 border border-secondary/40 text-slate-900 rounded-xl text-xs font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">content_paste</span>
                  <span>{pasteNotification}</span>
                </div>
              )}

              {/* 1. BASIC INFORMATION */}
              <div>
                <h4 className="text-xs font-mono uppercase font-bold text-slate-400 mb-3 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">info</span>
                  <span>1. General Information</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Solution Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editFormData.name}
                      onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Slug (URL anchor identifier)
                    </label>
                    <input
                      type="text"
                      value={editFormData.slug}
                      onChange={(e) => setEditFormData({ ...editFormData, slug: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Summary (Punchy 1-2 sentence overview for cards)
                    </label>
                    <input
                      type="text"
                      maxLength={300}
                      value={editFormData.summary}
                      onChange={(e) => setEditFormData({ ...editFormData, summary: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Detailed Technical Description
                    </label>
                    <textarea
                      rows={3}
                      value={editFormData.description}
                      onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50 leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-label-spec font-bold uppercase text-slate-700 mb-1">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={editFormData.sortOrder}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, sortOrder: Number(e.target.value) || 0 })
                      }
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/50"
                    />
                  </div>

                  <div className="flex items-center gap-6 pt-5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editFormData.isActive}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, isActive: e.target.checked })
                        }
                        className="h-4 w-4 rounded text-secondary focus:ring-secondary accent-secondary"
                      />
                      <span className="text-xs font-semibold text-slate-800">Active on Live Website</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editFormData.showSealantHelper}
                        onChange={(e) =>
                          setEditFormData({ ...editFormData, showSealantHelper: e.target.checked })
                        }
                        className="h-4 w-4 rounded text-secondary focus:ring-secondary accent-secondary"
                      />
                      <span className="text-xs font-semibold text-slate-800">
                        Show Sealant Helper Tool
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* 2. HERO IMAGE (CLOUDINARY & CLIPBOARD PASTE) */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">image</span>
                    <span>2. Hero Image (Cloudinary &amp; Clipboard Paste)</span>
                  </h4>

                  <button
                    type="button"
                    onClick={() => handlePasteButtonClick(true)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    title="Paste copied screenshot or image from clipboard (or press Ctrl + V)"
                  >
                    <span className="material-symbols-outlined text-[16px]">content_paste</span>
                    <span>Paste Image (Ctrl + V)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  {/* Image Preview Box */}
                  <div className="h-44 bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 relative flex items-center justify-center group">
                    {editImagePreview ? (
                      <>
                        <img
                          src={editImagePreview}
                          alt="New Hero Preview"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-2 left-2 bg-emerald-500 text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow">
                          New Image (Pending Save)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditImageFile(null);
                            setEditImagePreview(null);
                          }}
                          className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                          title="Revert back to original"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                      </>
                    ) : existingImageUrl ? (
                      <>
                        <img
                          src={existingImageUrl}
                          alt="Current Hero"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setExistingImageUrl(null);
                          }}
                          className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                          title="Remove hero image"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </>
                    ) : (
                      <div className="text-center p-4">
                        <span className="material-symbols-outlined text-slate-500 text-[40px] block mb-1">
                          add_photo_alternate
                        </span>
                        <span className="text-xs font-semibold text-slate-300 block">
                          No Hero Image Configured
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                          Upload file or press Ctrl + V
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="space-y-3">
                    <input
                      type="file"
                      ref={editFileInputRef}
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setEditImageFile(file);
                          setEditImagePreview(URL.createObjectURL(file));
                        }
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => editFileInputRef.current?.click()}
                      className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">upload_file</span>
                      <span>{existingImageUrl ? "Replace Hero Image" : "Upload Hero Image"}</span>
                    </button>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 space-y-1">
                      <p className="font-semibold text-emerald-700 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">auto_delete</span>
                        <span>Auto-Cleanup: Old image is deleted from Cloudinary.</span>
                      </p>
                      <p>
                        Target folder: <code className="font-mono text-slate-800 font-bold">beacon-trade/applications</code>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. BILL OF MATERIALS (BOM ITEMS) */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                      <span>3. Bill of Materials Set Items ({editItems.length})</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Materials packed into this solution set when contractor clicks &quot;Add All to Quote&quot;.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => addItemRow(true)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px] text-secondary">add</span>
                    <span>Add Material Item</span>
                  </button>
                </div>

                {editItems.length === 0 ? (
                  <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center">
                    <p className="text-xs text-slate-500 mb-2">No material items configured in this set.</p>
                    <button
                      type="button"
                      onClick={() => addItemRow(true)}
                      className="px-4 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      + Add First Item
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {editItems.map((item, idx) => renderItemEditor(item, idx, true))}
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 sticky bottom-0 bg-white py-2">
                <button
                  type="button"
                  onClick={() => setEditingApplication(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <span className="material-symbols-outlined text-[18px] animate-spin text-secondary">
                        progress_activity
                      </span>
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px] text-secondary">check_circle</span>
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE CONFIRMATION MODAL                                                 */}
      {/* ========================================================================= */}
      {deletingApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-100">
            <div className="flex items-center gap-3.5 mb-4 text-rose-600">
              <div className="h-12 w-12 rounded-2xl bg-rose-50 flex items-center justify-center font-bold shrink-0">
                <span className="material-symbols-outlined text-[26px]">warning</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900 leading-tight">
                  Delete Solution?
                </h3>
                <p className="text-xs text-slate-500 font-mono">This action is permanent</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Are you sure you want to delete{" "}
              <strong className="text-slate-900">&quot;{deletingApplication.name}&quot;</strong>?
              This will remove all {deletingApplication.items?.length || 0} items from this set
              and automatically delete its hero image from Cloudinary.
            </p>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeletingApplication(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <span className="material-symbols-outlined text-[16px] animate-spin">
                      progress_activity
                    </span>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
