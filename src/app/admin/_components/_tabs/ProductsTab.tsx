"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import {
  fetchAllProducts,
  fetchBrands,
  fetchProductsPageData,
  createAdminProductApi,
  updateAdminProductStockApi,
  updateAdminProductApi,
  deleteAdminProductApi,
  uploadAssetApi,
  deleteAssetApi,
  triggerRevalidation,
} from "@/lib/api";
import { routes } from "@/lib/site";
import type { ProductDTO, StockStatus, BrandDTO, CategoryDTO } from "@/lib/types";

interface Props {
  token: string;
}

export const TRADE_UNITS = [
  { value: "cartridge", label: "Cartridge (Standard Cartridge)" },
  { value: "sausage", label: "Sausage / Foil (600ml / 400ml)" },
  { value: "roll", label: "Roll (Tape / Membrane / Foam)" },
  { value: "box", label: "Box (Multi-pack / Screws)" },
  { value: "carton", label: "Carton" },
  { value: "tube", label: "Tube" },
  { value: "pcs", label: "Pieces (Pcs / Unit)" },
  { value: "set", label: "Set" },
  { value: "sheet", label: "Sheet" },
  { value: "kg", label: "Kilogram (Kg)" },
  { value: "metre", label: "Metre (m)" },
  { value: "bag", label: "Bag" },
] as const;

export default function ProductsTab({ token }: Props) {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Filters & Search
  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStock, setSelectedStock] = useState("");
  const [selectedPricing, setSelectedPricing] = useState("");
  const [selectedDatasheet, setSelectedDatasheet] = useState("");
  const [sortBy, setSortBy] = useState<"default" | "name_asc" | "name_desc" | "code_asc" | "price_asc" | "price_desc">("default");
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
    if (selectedBrand) count++;
    if (selectedCategory) count++;
    if (selectedStock) count++;
    if (selectedPricing) count++;
    if (selectedDatasheet) count++;
    if (sortBy !== "default") count++;
    return count;
  }, [selectedBrand, selectedCategory, selectedStock, selectedPricing, selectedDatasheet, sortBy]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(12);

  // Add Product modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: "",
    code: "",
    brand: "",
    category: "",
    grade: "",
    sizes: "300ml Cartridge",
    colours: "",
    quoteUnit: "cartridge",
    shortDescription: "",
    description: "",
    mainUse: "",
    surfaces: "",
    pricingMode: "quote_only" as "quote_only" | "public",
    priceAmount: "",
    mrp: "",
    gstPercent: 18,
    stockStatus: "in_stock" as StockStatus,
    datasheetRequiresPhone: true,
  });
  const [selectedImageFiles, setSelectedImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedDatasheetFile, setSelectedDatasheetFile] = useState<File | null>(null);
  const [datasheetPreviewName, setDatasheetPreviewName] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Edit product state
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    code: "",
    brand: "",
    category: "",
    grade: "",
    quoteUnit: "cartridge",
    pricingMode: "quote_only" as "quote_only" | "public",
    priceAmount: "",
    mrp: "",
    gstPercent: 18,
    stockStatus: "in_stock" as StockStatus,
    shortDescription: "",
    description: "",
    mainUse: "",
    surfaces: "",
    standards: "",
    sizes: "",
    colours: "",
    searchKeywords: "",
    isFeatured: false,
    isPopular: false,
    specs: [] as { label: string; value: string }[],
    datasheetRequiresPhone: true,
  });
  const [existingImages, setExistingImages] = useState<{ url: string; alt?: string }[]>([]);
  const [editImageFiles, setEditImageFiles] = useState<File[]>([]);
  const [editImagePreviews, setEditImagePreviews] = useState<string[]>([]);
  const [existingDatasheetUrl, setExistingDatasheetUrl] = useState<string | null>(null);
  const [editDatasheetFile, setEditDatasheetFile] = useState<File | null>(null);
  const [editDatasheetPreviewName, setEditDatasheetPreviewName] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Image replacement & clipboard paste state
  const replaceImageIndexRef = useRef<number | null>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const [pasteNotification, setPasteNotification] = useState<string | null>(null);

  // Delete product state
  const [deletingProduct, setDeletingProduct] = useState<ProductDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);


  // Notifications
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  // Reset to first page when any filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    selectedBrand,
    selectedCategory,
    selectedStock,
    selectedPricing,
    selectedDatasheet,
    sortBy,
    itemsPerPage,
  ]);

  async function loadInitialData() {
    setIsLoading(true);
    const [prods, brs, pageData] = await Promise.all([
      fetchAllProducts({ noCache: true }),
      fetchBrands(),
      fetchProductsPageData(),
    ]);
    setProducts(prods);
    setBrands(brs);
    setCategories(pageData.categories || []);
    setIsLoading(false);
  }

  // Handle multiple product image selections
  const handleImagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newFiles = [...selectedImageFiles, ...files].slice(0, 8); // Max 8 images
      setSelectedImageFiles(newFiles);
      setImagePreviews(newFiles.map((file) => URL.createObjectURL(file)));
    }
  };

  const handleRemoveImage = (index: number) => {
    const newFiles = selectedImageFiles.filter((_, i) => i !== index);
    setSelectedImageFiles(newFiles);
    setImagePreviews(newFiles.map((file) => URL.createObjectURL(file)));
  };

  // Handle datasheet PDF selection
  const handleDatasheetSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedDatasheetFile(file);
      setDatasheetPreviewName(file.name);
    }
  };

  const handleRemoveDatasheet = () => {
    setSelectedDatasheetFile(null);
    setDatasheetPreviewName(null);
  };

  // Reset add product form
  const resetAddForm = () => {
    setAddFormData({
      name: "",
      code: "",
      brand: brands[0]?.id || "",
      category: categories[0]?.id || "",
      grade: "",
      sizes: "300ml Cartridge",
      colours: "",
      quoteUnit: "cartridge",
      shortDescription: "",
      description: "",
      mainUse: "",
      surfaces: "",
      pricingMode: "quote_only",
      priceAmount: "",
      mrp: "",
      gstPercent: 18,
      stockStatus: "in_stock",
      datasheetRequiresPhone: true,
    });
    setSelectedImageFiles([]);
    setImagePreviews([]);
    setSelectedDatasheetFile(null);
    setDatasheetPreviewName(null);
  };

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setSelectedBrand("");
    setSelectedCategory("");
    setSelectedStock("");
    setSelectedPricing("");
    setSelectedDatasheet("");
    setSortBy("default");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    selectedBrand !== "" ||
    selectedCategory !== "" ||
    selectedStock !== "" ||
    selectedPricing !== "" ||
    selectedDatasheet !== "" ||
    sortBy !== "default";

  // Handle Create Product Submit
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!addFormData.name.trim() || !addFormData.code.trim()) {
      setActionError("Product Name and Code are required.");
      return;
    }
    if (!addFormData.brand) {
      setActionError("Please select a brand.");
      return;
    }
    if (!addFormData.category) {
      setActionError("Please select a category.");
      return;
    }

    setIsCreating(true);
    setActionError(null);
    setSuccessMessage(null);

    try {
      const uploadedImages: any[] = [];
      if (selectedImageFiles.length > 0) {
        const uploadPromises = selectedImageFiles.map((file) =>
          uploadAssetApi(token, file, "products")
        );
        const results = await Promise.all(uploadPromises);
        for (const res of results) {
          if (res.success && res.mediaAsset) {
            uploadedImages.push(res.mediaAsset);
          } else {
            throw new Error(res.message || "Failed to upload product images to Cloudinary");
          }
        }
      }

      let uploadedDatasheetAsset: any = undefined;
      if (selectedDatasheetFile) {
        const sheetRes = await uploadAssetApi(token, selectedDatasheetFile, "datasheets");
        if (sheetRes.success && sheetRes.fileAsset) {
          uploadedDatasheetAsset = sheetRes.fileAsset;
        } else {
          throw new Error(sheetRes.message || "Failed to upload technical datasheet to Cloudinary");
        }
      }

      const surfacesArray = addFormData.surfaces
        ? addFormData.surfaces
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const sizesArray = addFormData.sizes
        ? addFormData.sizes
            .split(",")
            .map((s) => ({ label: s.trim(), available: true }))
            .filter((s) => s.label)
        : [];

      const coloursArray = addFormData.colours
        ? addFormData.colours
            .split(",")
            .map((c) => ({ name: c.trim() }))
            .filter((c) => c.name)
        : [];

      const payload: Record<string, any> = {
        name: addFormData.name.trim(),
        code: addFormData.code.trim().toUpperCase(),
        brand: addFormData.brand,
        category: addFormData.category,
        grade: addFormData.grade.trim() || undefined,
        packSize: sizesArray[0]?.label || undefined,
        sizes: sizesArray,
        colours: coloursArray,
        quoteUnit: addFormData.quoteUnit.trim() || "pcs",
        shortDescription: addFormData.shortDescription.trim() || undefined,
        description: addFormData.description.trim() || undefined,
        mainUse: addFormData.mainUse.trim() || undefined,
        surfaces: surfacesArray,
        images: uploadedImages,
        datasheet: uploadedDatasheetAsset,
        datasheetRequiresPhone: addFormData.datasheetRequiresPhone,
        pricing: {
          mode: addFormData.pricingMode === "public" ? "public" : "quote_only",
          amount: addFormData.priceAmount ? Number(addFormData.priceAmount) : undefined,
          mrp: addFormData.mrp ? Number(addFormData.mrp) : undefined,
          gstPercent: Number(addFormData.gstPercent) || 18,
          unit: addFormData.quoteUnit.trim() || "pcs",
        },
        stock: {
          status: addFormData.stockStatus,
        },
        status: "published",
      };

      const res = await createAdminProductApi(token, payload);
      if (res.success && res.data) {
        setProducts((prev) => [res.data, ...prev]);
        setSuccessMessage(`Product "${res.data.name}" created successfully!`);
        setIsAddModalOpen(false);
        resetAddForm();
        triggerRevalidation([
          "/products",
          "/beacon-trade",
          "/beacon-trade-india",
          `/products/${res.data.categorySlug}`,
          `/products/${res.data.categorySlug}/${res.data.slug}`,
        ]);
      } else {
        setActionError(res.message || "Failed to create product.");
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to create product.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleStockChange = async (productId: string, newStatus: StockStatus) => {
    setIsUpdating(true);
    const res = await updateAdminProductStockApi(token, productId, newStatus);
    if (res.success) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, stock: { ...p.stock, status: newStatus } } : p
        )
      );
      const prod = products.find((p) => p.id === productId);
      if (prod) {
        triggerRevalidation([
          "/products",
          "/beacon-trade",
          "/beacon-trade-india",
          `/products/${prod.categorySlug}`,
          `/products/${prod.categorySlug}/${prod.slug}`,
        ]);
      }
    }
    setIsUpdating(false);
  };

  const handleOpenEdit = (prod: ProductDTO) => {
    setEditingProduct(prod);

    const matchedBrand = brands.find(
      (b) =>
        b.displayName?.toLowerCase() === prod.brandName?.toLowerCase() ||
        b.name?.toLowerCase() === prod.brandName?.toLowerCase() ||
        b.id === (prod as any).brand
    );

    const matchedCategory = categories.find(
      (c) =>
        c.name?.toLowerCase() === prod.categoryName?.toLowerCase() ||
        c.slug === prod.categorySlug ||
        c.id === (prod as any).category
    );

    setEditFormData({
      name: prod.name || "",
      code: prod.code || "",
      brand: matchedBrand?.id || (prod as any).brand || brands[0]?.id || "",
      category: matchedCategory?.id || (prod as any).category || categories[0]?.id || "",
      grade: prod.grade || "",
      quoteUnit: prod.quoteUnit || "pcs",
      pricingMode: prod.pricing?.mode === "public" ? "public" : "quote_only",
      priceAmount: prod.pricing?.amount ? String(prod.pricing.amount) : "",
      mrp: prod.pricing?.mrp ? String(prod.pricing.mrp) : "",
      gstPercent: prod.pricing?.gstPercent ?? 18,
      stockStatus: prod.stock?.status || "in_stock",
      shortDescription: prod.shortDescription || "",
      description: prod.description || "",
      mainUse: prod.mainUse || "",
      surfaces: Array.isArray(prod.surfaces) ? prod.surfaces.join(", ") : "",
      standards: Array.isArray(prod.standards) ? prod.standards.join(", ") : "",
      sizes: Array.isArray(prod.sizes) ? prod.sizes.map((s) => s.label).join(", ") : "",
      colours: Array.isArray(prod.colours) ? prod.colours.map((c) => c.name).join(", ") : "",
      searchKeywords: Array.isArray(prod.searchKeywords) ? prod.searchKeywords.join(", ") : "",
      isFeatured: Boolean(prod.isFeatured),
      isPopular: Boolean(prod.isPopular),
      specs:
        Array.isArray(prod.specs) && prod.specs.length > 0
          ? prod.specs.map((s) => ({ label: s.label, value: s.value }))
          : [],
      datasheetRequiresPhone: prod.datasheetRequiresPhone !== false,
    });

    setExistingImages(Array.isArray(prod.images) ? [...prod.images] : []);
    setEditImageFiles([]);
    setEditImagePreviews([]);
    setExistingDatasheetUrl(prod.datasheetUrl || null);
    setEditDatasheetFile(null);
    setEditDatasheetPreviewName(null);
    setActionError(null);
    setPasteNotification(null);
  };

  // Clipboard Image Paste Handler (supports Ctrl+V anywhere on the modal)
  const handlePasteImage = useCallback(
    (e: React.ClipboardEvent | ClipboardEvent, isEditMode: boolean = true) => {
      const clipboardData =
        (e as React.ClipboardEvent).clipboardData || (window.event as any)?.clipboardData;
      if (!clipboardData) return;

      const items = Array.from(clipboardData.items || []);
      const imageItems = items.filter((item: any) => item.type && item.type.startsWith("image/"));

      if (imageItems.length > 0) {
        e.preventDefault();
        const files: File[] = [];
        for (const item of imageItems) {
          const blob = (item as any).getAsFile();
          if (blob) {
            const ext = blob.type.split("/")[1] || "png";
            const file = new File(
              [blob],
              `clipboard_image_${Date.now()}.${ext}`,
              { type: blob.type }
            );
            files.push(file);
          }
        }

        if (files.length > 0) {
          if (isEditMode) {
            setEditImageFiles((prev) => [...prev, ...files].slice(0, 8));
            setEditImagePreviews((prev) => [
              ...prev,
              ...files.map((f) => URL.createObjectURL(f)),
            ]);
          } else {
            setSelectedImageFiles((prev) => [...prev, ...files].slice(0, 8));
            setImagePreviews((prev) => [
              ...prev,
              ...files.map((f) => URL.createObjectURL(f)),
            ]);
          }
          setPasteNotification("📋 Image pasted from clipboard!");
          setTimeout(() => setPasteNotification(null), 3000);
        }
      }
    },
    []
  );

  // Global window paste listener when an image modal is open
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      if (editingProduct) {
        handlePasteImage(e, true);
      } else if (isAddModalOpen) {
        handlePasteImage(e, false);
      }
    };
    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, [editingProduct, isAddModalOpen, handlePasteImage]);

  // Click-to-paste button using Navigator Clipboard API
  const handlePasteButtonClick = async (isEditMode: boolean = true) => {
    try {
      if (!navigator.clipboard?.read) {
        setActionError("Direct clipboard access not allowed by browser. Please press Ctrl + V on this modal.");
        return;
      }
      const clipboardItems = await navigator.clipboard.read();
      const files: File[] = [];
      for (const item of clipboardItems) {
        for (const type of item.types) {
          if (type.startsWith("image/")) {
            const blob = await item.getType(type);
            const ext = type.split("/")[1] || "png";
            const file = new File([blob], `clipboard_image_${Date.now()}.${ext}`, { type });
            files.push(file);
          }
        }
      }
      if (files.length > 0) {
        if (isEditMode) {
          setEditImageFiles((prev) => [...prev, ...files].slice(0, 8));
          setEditImagePreviews((prev) => [
            ...prev,
            ...files.map((f) => URL.createObjectURL(f)),
          ]);
        } else {
          setSelectedImageFiles((prev) => [...prev, ...files].slice(0, 8));
          setImagePreviews((prev) => [
            ...prev,
            ...files.map((f) => URL.createObjectURL(f)),
          ]);
        }
        setPasteNotification("📋 Image pasted from clipboard!");
        setTimeout(() => setPasteNotification(null), 3000);
      } else {
        setActionError("No image found in clipboard. Copy an image first, then paste.");
      }
    } catch {
      setActionError("Direct clipboard read blocked by browser permissions. Please press Ctrl + V to paste.");
    }
  };

  // Replace individual existing image handler
  const handleReplaceExistingImageClick = (index: number) => {
    replaceImageIndexRef.current = index;
    replaceFileInputRef.current?.click();
  };

  const handleReplaceFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const index = replaceImageIndexRef.current;
    if (file && index !== null && index >= 0 && index < existingImages.length) {
      // Remove old image from existing (which queues it for deletion from Cloudinary upon save)
      setExistingImages((prev) => prev.filter((_, i) => i !== index));
      // Add replacement file
      setEditImageFiles((prev) => [...prev, file]);
      setEditImagePreviews((prev) => [...prev, URL.createObjectURL(file)]);
      setPasteNotification(`Image #${index + 1} marked for replacement with "${file.name}".`);
      setTimeout(() => setPasteNotification(null), 3500);
    }
    if (e.target) e.target.value = "";
    replaceImageIndexRef.current = null;
  };

  // Specification row helpers
  const handleAddEditSpecRow = () => {
    setEditFormData((prev) => ({
      ...prev,
      specs: [...prev.specs, { label: "", value: "" }],
    }));
  };

  const handleUpdateEditSpecRow = (index: number, field: "label" | "value", val: string) => {
    setEditFormData((prev) => {
      const updated = [...prev.specs];
      updated[index] = { ...updated[index], [field]: val };
      return { ...prev, specs: updated };
    });
  };

  const handleRemoveEditSpecRow = (index: number) => {
    setEditFormData((prev) => ({
      ...prev,
      specs: prev.specs.filter((_, i) => i !== index),
    }));
  };

  const handleEditImagesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const newFiles = [...editImageFiles, ...files].slice(0, 8);
      setEditImageFiles(newFiles);
      setEditImagePreviews(newFiles.map((file) => URL.createObjectURL(file)));
    }
  };

  const handleRemoveExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveNewImage = (index: number) => {
    const newFiles = editImageFiles.filter((_, i) => i !== index);
    setEditImageFiles(newFiles);
    setEditImagePreviews(newFiles.map((file) => URL.createObjectURL(file)));
  };

  const handleEditDatasheetSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditDatasheetFile(file);
      setEditDatasheetPreviewName(file.name);
    }
  };

  const handleRemoveEditDatasheet = () => {
    setEditDatasheetFile(null);
    setEditDatasheetPreviewName(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSaving(true);
    setActionError(null);

    try {
      // 1. Upload newly selected product images if any
      const newlyUploadedImages: any[] = [];
      if (editImageFiles.length > 0) {
        const uploadPromises = editImageFiles.map((file) =>
          uploadAssetApi(token, file, "products")
        );
        const results = await Promise.all(uploadPromises);
        for (const res of results) {
          if (res.success && res.mediaAsset) {
            newlyUploadedImages.push(res.mediaAsset);
          } else {
            throw new Error(res.message || "Failed to upload new product images to Cloudinary");
          }
        }
      }

      const finalImages = [...existingImages, ...newlyUploadedImages];

      // 2. Upload new datasheet file if selected
      let uploadedDatasheetAsset: any = undefined;
      if (editDatasheetFile) {
        const sheetRes = await uploadAssetApi(token, editDatasheetFile, "datasheets");
        if (sheetRes.success && sheetRes.fileAsset) {
          uploadedDatasheetAsset = sheetRes.fileAsset;
        } else {
          throw new Error(sheetRes.message || "Failed to upload technical datasheet to Cloudinary");
        }
      }

      const surfacesArray = editFormData.surfaces
        ? editFormData.surfaces
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const standardsArray = editFormData.standards
        ? editFormData.standards
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const sizesArray = editFormData.sizes
        ? editFormData.sizes
            .split(",")
            .map((s) => ({ label: s.trim() }))
            .filter((s) => s.label)
        : [];

      const coloursArray = editFormData.colours
        ? editFormData.colours
            .split(",")
            .map((c) => ({ name: c.trim() }))
            .filter((c) => c.name)
        : [];

      const keywordsArray = editFormData.searchKeywords
        ? editFormData.searchKeywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean)
        : [];

      const validSpecs = editFormData.specs
        .filter((s) => s.label.trim() && s.value.trim())
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }));

      const payload: Record<string, any> = {
        name: editFormData.name.trim(),
        code: editFormData.code.trim().toUpperCase(),
        brand: editFormData.brand,
        category: editFormData.category,
        grade: editFormData.grade.trim() || undefined,
        packSize: sizesArray[0]?.label || undefined,
        quoteUnit: editFormData.quoteUnit.trim() || "pcs",
        shortDescription: editFormData.shortDescription.trim() || undefined,
        description: editFormData.description.trim() || undefined,
        mainUse: editFormData.mainUse.trim() || undefined,
        surfaces: surfacesArray,
        standards: standardsArray,
        sizes: sizesArray,
        colours: coloursArray,
        searchKeywords: keywordsArray,
        specs: validSpecs,
        isFeatured: Boolean(editFormData.isFeatured),
        isPopular: Boolean(editFormData.isPopular),
        images: finalImages,
        datasheetRequiresPhone: editFormData.datasheetRequiresPhone,
        pricing: {
          mode: editFormData.pricingMode === "public" ? "public" : "quote_only",
          amount: editFormData.priceAmount ? Number(editFormData.priceAmount) : undefined,
          mrp: editFormData.mrp ? Number(editFormData.mrp) : undefined,
          gstPercent: Number(editFormData.gstPercent) || 18,
          unit: editFormData.quoteUnit.trim() || "pcs",
        },
        stock: {
          status: editFormData.stockStatus,
        },
      };

      if (uploadedDatasheetAsset) {
        payload.datasheet = uploadedDatasheetAsset;
      } else if (!existingDatasheetUrl && !editDatasheetFile) {
        payload.datasheet = null;
      }

      const res = await updateAdminProductApi(token, editingProduct.id, payload);
      if (res.success && res.data) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? { ...p, ...res.data } : p))
        );
        const updatedCat = res.data.categorySlug || editingProduct.categorySlug;
        const updatedSlug = res.data.slug || editingProduct.slug;
        setEditingProduct(null);
        setSuccessMessage(
          `Product "${res.data.name}" updated successfully. Any replaced or removed images were purged from Cloudinary.`
        );
        triggerRevalidation([
          "/products",
          "/beacon-trade",
          "/beacon-trade-india",
          `/products/${updatedCat}`,
          `/products/${updatedCat}/${updatedSlug}`,
        ]);
      } else {
        setActionError(res.message || "Failed to update product.");
      }
    } catch (err: any) {
      setActionError(err.message || "Failed to update product.");
    } finally {
      setIsSaving(false);
    }
  };


  const handleDeleteConfirm = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    setActionError(null);

    const deletedCat = deletingProduct.categorySlug;
    const deletedSlug = deletingProduct.slug;

    const res = await deleteAdminProductApi(token, deletingProduct.id);
    if (res.success) {
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
      setSuccessMessage("Product deleted successfully.");
      triggerRevalidation([
        "/products",
        "/beacon-trade",
        "/beacon-trade-india",
        `/products/${deletedCat}`,
        `/products/${deletedCat}/${deletedSlug}`,
      ]);
    } else {
      setActionError(res.message || "Failed to delete product.");
    }
    setIsDeleting(false);
  };

  // Filter & sort logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search
        const query = search.toLowerCase().trim();
        if (query) {
          const matchName = p.name.toLowerCase().includes(query);
          const matchCode = p.code.toLowerCase().includes(query);
          const matchBrand = p.brandName.toLowerCase().includes(query);
          const matchCat = p.categoryName && p.categoryName.toLowerCase().includes(query);
          if (!matchName && !matchCode && !matchBrand && !matchCat) return false;
        }

        // Brand
        if (selectedBrand && p.brandName.toLowerCase() !== selectedBrand.toLowerCase()) {
          return false;
        }

        // Category
        if (selectedCategory && p.categoryName && p.categoryName.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }

        // Stock Status
        if (selectedStock && p.stock?.status !== selectedStock) {
          return false;
        }

        // Pricing Mode
        if (selectedPricing) {
          if (selectedPricing === "public" && p.pricing?.mode !== "public") return false;
          if (selectedPricing === "quote_only" && p.pricing?.mode === "public") return false;
        }

        // Datasheet
        if (selectedDatasheet) {
          if (selectedDatasheet === "has_datasheet" && !p.datasheetUrl) return false;
          if (selectedDatasheet === "no_datasheet" && p.datasheetUrl) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name_asc") return a.name.localeCompare(b.name);
        if (sortBy === "name_desc") return b.name.localeCompare(a.name);
        if (sortBy === "code_asc") return a.code.localeCompare(b.code);
        if (sortBy === "price_asc") {
          const priceA = a.pricing?.mode === "public" && a.pricing?.amount ? a.pricing.amount : 0;
          const priceB = b.pricing?.mode === "public" && b.pricing?.amount ? b.pricing.amount : 0;
          return priceA - priceB;
        }
        if (sortBy === "price_desc") {
          const priceA = a.pricing?.mode === "public" && a.pricing?.amount ? a.pricing.amount : 0;
          const priceB = b.pricing?.mode === "public" && b.pricing?.amount ? b.pricing.amount : 0;
          return priceB - priceA;
        }
        return 0; // Default order
      });
  }, [
    products,
    search,
    selectedBrand,
    selectedCategory,
    selectedStock,
    selectedPricing,
    selectedDatasheet,
    sortBy,
  ]);

  // Pagination calculation
  const totalItems = filteredProducts.length;
  const effectivePerPage = itemsPerPage === 999 ? totalItems : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(totalItems / effectivePerPage));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * effectivePerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + effectivePerPage);

  return (
    <div>
      {/* Top Controls Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="font-headline-sm text-2xl font-bold uppercase text-slate-900 leading-tight">
            Product Catalog &amp; Inventory ({products.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time stock status control, specifications, Cloudinary images &amp; TDS datasheets.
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

          {/* Add Product Trigger Button */}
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
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR (Consolidated Single Filter Dropdown) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 sm:p-3 mb-6 shadow-xs">
        <div className="flex flex-row items-center justify-between gap-2 sm:gap-2.5">
          {/* Search Box */}
          <div className="relative flex-1 min-w-0">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[17px] text-slate-400">
              search
            </span>
            <input
              type="text"
              placeholder="Search code, title..."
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
                        Filter Products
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
                    {/* Brand Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Brand
                      </label>
                      <select
                        value={selectedBrand}
                        onChange={(e) => setSelectedBrand(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="">All Brands</option>
                        {brands.map((b) => (
                          <option key={b.id} value={b.displayName}>
                            {b.displayName}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Category Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Category
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="">All Categories</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Stock Status Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Stock Status
                      </label>
                      <select
                        value={selectedStock}
                        onChange={(e) => setSelectedStock(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="">All Stock</option>
                        <option value="in_stock">🟢 In Stock</option>
                        <option value="low_stock">🟡 Low Stock</option>
                        <option value="out_of_stock">🔴 Out of Stock</option>
                        <option value="on_request">🔵 On Request</option>
                      </select>
                    </div>

                    {/* Pricing Mode Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Pricing Mode
                      </label>
                      <select
                        value={selectedPricing}
                        onChange={(e) => setSelectedPricing(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="">All Pricing Modes</option>
                        <option value="quote_only">Quote / RFQ Only</option>
                        <option value="public">Public Listed Price</option>
                      </select>
                    </div>

                    {/* Technical Datasheet Filter */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        TDS Datasheet
                      </label>
                      <select
                        value={selectedDatasheet}
                        onChange={(e) => setSelectedDatasheet(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="">All Datasheet Status</option>
                        <option value="has_datasheet">📄 Has TDS PDF</option>
                        <option value="no_datasheet">No Datasheet</option>
                      </select>
                    </div>

                    {/* Sort Order */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Sort Order
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-mono focus:bg-white focus:border-secondary focus:outline-none cursor-pointer"
                      >
                        <option value="default">Default Order</option>
                        <option value="name_asc">Name: A to Z</option>
                        <option value="name_desc">Name: Z to A</option>
                        <option value="code_asc">Code: A to Z</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                      </select>
                    </div>
                  </div>

                  {/* Dropdown Footer Actions */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100">
                    <span className="text-[11px] font-mono text-slate-500">
                      Matches <strong className="text-slate-900">{totalItems}</strong> items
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
                Showing <strong className="text-slate-900">{paginatedProducts.length}</strong> of{" "}
                <strong className="text-slate-900">{totalItems}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Active Filter Chips Bar (Shown when any filter is active) */}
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

            {selectedBrand && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 font-medium">
                <span>Brand: {selectedBrand}</span>
                <button
                  type="button"
                  onClick={() => setSelectedBrand("")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove brand filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {selectedCategory && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-900 border border-indigo-200 font-medium">
                <span>Category: {selectedCategory}</span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove category filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {selectedStock && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
                <span>
                  Stock:{" "}
                  {selectedStock === "in_stock"
                    ? "In Stock"
                    : selectedStock === "low_stock"
                    ? "Low Stock"
                    : selectedStock === "out_of_stock"
                    ? "Out of Stock"
                    : "On Request"}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedStock("")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove stock filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {selectedPricing && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-900 border border-sky-200 font-medium">
                <span>
                  Pricing: {selectedPricing === "quote_only" ? "Quote Only" : "Public Price"}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedPricing("")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove pricing filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {selectedDatasheet && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-900 border border-purple-200 font-medium">
                <span>
                  Datasheet: {selectedDatasheet === "has_datasheet" ? "Has TDS" : "No TDS"}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedDatasheet("")}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove datasheet filter"
                >
                  <span className="material-symbols-outlined text-[13px]">close</span>
                </button>
              </span>
            )}

            {sortBy !== "default" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-medium">
                <span>
                  Sort:{" "}
                  {sortBy === "name_asc"
                    ? "Name A-Z"
                    : sortBy === "name_desc"
                    ? "Name Z-A"
                    : sortBy === "code_asc"
                    ? "Code A-Z"
                    : sortBy === "price_asc"
                    ? "Price Low-High"
                    : "Price High-Low"}
                </span>
                <button
                  type="button"
                  onClick={() => setSortBy("default")}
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

      {/* Notifications */}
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
          <span className="text-xs font-mono uppercase tracking-wider">Loading Product Catalog...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-400">
          <span className="material-symbols-outlined text-[48px] text-slate-300">inventory_2</span>
          <p className="mt-2 text-sm text-slate-600 font-medium">
            No products found matching your current filter criteria.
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4.5">
          {paginatedProducts.map((prod) => {
            const primaryImage = prod.images?.[0]?.url || (prod as any).imageUrl;
            return (
              <div
                key={prod.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Image Container */}
                  <div className="relative aspect-4/3 bg-slate-50 border-b border-slate-100 p-4 flex items-center justify-center overflow-hidden">
                    {primaryImage ? (
                      <img
                        src={primaryImage}
                        alt={prod.name}
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="text-slate-300 flex flex-col items-center gap-1">
                        <span className="material-symbols-outlined text-[36px]">photo_library</span>
                        <span className="text-[10px] font-mono uppercase">No Image</span>
                      </div>
                    )}

                    {/* Code Badge */}
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-lg bg-slate-900/90 text-white font-mono text-[10px] font-bold tracking-wider backdrop-blur-xs">
                      {prod.code}
                    </span>

                    {/* Datasheet Badge */}
                    {prod.datasheetUrl && (
                      <a
                        href={prod.datasheetUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="View Technical Datasheet"
                        className="absolute top-3 right-3 h-6 w-6 rounded-lg bg-amber-500/90 hover:bg-amber-600 text-white flex items-center justify-center shadow-xs transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]">description</span>
                      </a>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-4">
                    {/* Brand & Category Tags */}
                    <div className="flex items-center gap-1.5 flex-wrap mb-1.5 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded-md bg-secondary/15 text-slate-800 font-bold">
                        {prod.brandName}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500 truncate max-w-[130px]">
                        {prod.categoryName}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-snug mb-2">
                      {prod.name}
                    </h3>

                    {/* Stock Status Selector */}
                    <div className="mt-3">
                      <select
                        value={prod.stock?.status || "in_stock"}
                        disabled={isUpdating}
                        onChange={(e) => handleStockChange(prod.id, e.target.value as StockStatus)}
                        className={`w-full text-[11px] font-mono font-bold rounded-xl px-2.5 py-1.5 border transition-all cursor-pointer ${
                          prod.stock?.status === "in_stock"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : prod.stock?.status === "low_stock"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : prod.stock?.status === "out_of_stock"
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : "bg-blue-50 text-blue-800 border-blue-200"
                        }`}
                      >
                        <option value="in_stock">🟢 In Stock</option>
                        <option value="low_stock">🟡 Low Stock</option>
                        <option value="out_of_stock">🔴 Out of Stock</option>
                        <option value="on_request">🔵 On Request</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="px-4 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] font-mono font-bold text-slate-600">
                    {prod.pricing?.mode === "public" && prod.pricing?.amount ? (
                      <span className="text-slate-900 font-extrabold">
                        ₹{prod.pricing.amount.toLocaleString()}{" "}
                        <span className="font-normal text-slate-500">/ {prod.quoteUnit || "pcs"}</span>
                      </span>
                    ) : (
                      <span>
                        RFQ Only{" "}
                        <span className="font-normal text-slate-400">({prod.quoteUnit || "pcs"})</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <Link
                      href={routes.product(prod.categorySlug || "sealants", prod.slug)}
                      target="_blank"
                      title="Preview Product Page"
                      className="p-1 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-[15px]">visibility</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(prod)}
                      title="Edit Product"
                      className="p-1 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingProduct(prod)}
                      title="Delete Product"
                      className="p-1 rounded-lg border border-rose-200 text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= TABLE VIEW ================= */
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Pricing Mode</th>
                  <th className="p-4">Stock Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body-md">
                {paginatedProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          {prod.images?.[0]?.url || (prod as any).imageUrl ? (
                            <img
                              src={prod.images?.[0]?.url || (prod as any).imageUrl}
                              alt={prod.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="material-symbols-outlined text-[18px] text-slate-300">
                              photo_library
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1">
                            {prod.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono">Code: {prod.code}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-secondary/15 text-slate-800 font-mono font-bold text-[10px]">
                        {prod.brandName}
                      </span>
                    </td>

                    <td className="p-4 text-slate-600 font-mono text-[11px]">
                      {prod.categoryName || "General"}
                    </td>

                    <td className="p-4 font-mono text-slate-600 text-[11px]">
                      {prod.pricing?.mode === "public" && prod.pricing?.amount ? (
                        <div>
                          <span className="font-bold text-slate-900">₹{prod.pricing.amount.toLocaleString()}</span>
                          <span className="text-slate-400 text-[10px] block">per {prod.quoteUnit || prod.pricing?.unit || "pcs"}</span>
                        </div>
                      ) : (
                        <div>
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            RFQ Only
                          </span>
                          <span className="text-slate-400 text-[10px] block mt-0.5">unit: {prod.quoteUnit || prod.pricing?.unit || "pcs"}</span>
                        </div>
                      )}
                    </td>

                    <td className="p-4">
                      <select
                        value={prod.stock?.status || "in_stock"}
                        disabled={isUpdating}
                        onChange={(e) => handleStockChange(prod.id, e.target.value as StockStatus)}
                        className={`text-[11px] font-mono font-bold rounded-xl px-2.5 py-1 border transition-all cursor-pointer ${
                          prod.stock?.status === "in_stock"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : prod.stock?.status === "low_stock"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : prod.stock?.status === "out_of_stock"
                            ? "bg-rose-50 text-rose-800 border-rose-200"
                            : "bg-blue-50 text-blue-800 border-blue-200"
                        }`}
                      >
                        <option value="in_stock">🟢 In Stock</option>
                        <option value="low_stock">🟡 Low Stock</option>
                        <option value="out_of_stock">🔴 Out of Stock</option>
                        <option value="on_request">🔵 On Request</option>
                      </select>
                    </td>

                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={routes.product(prod.categorySlug || "sealants", prod.slug)}
                          target="_blank"
                          title="Preview Product Page"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all"
                        >
                          <span className="material-symbols-outlined text-[16px]">visibility</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(prod)}
                          title="Edit Product"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProduct(prod)}
                          title="Delete Product"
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
      {!isLoading && filteredProducts.length > 0 && (
        <div className="mt-6 p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          {/* Per Page Selector & Summary */}
          <div className="flex items-center gap-3 text-xs font-mono text-slate-600">
            <span>Show</span>
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:border-secondary cursor-pointer"
            >
              <option value={12}>12 / page</option>
              <option value={24}>24 / page</option>
              <option value={48}>48 / page</option>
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

      {/* ================= ADD PRODUCT MODAL ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 my-8 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-secondary/20 text-slate-950 flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[20px]">add_box</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                    Add Catalog Product
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Upload specifications, Cloudinary product images, and TDS datasheet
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

            <form onSubmit={handleCreateProduct} className="mt-5 space-y-4 text-xs">
              {/* Product Name & Code */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DOWSIL™ 789 Silicone Weatherproofing Sealant"
                    value={addFormData.name}
                    onChange={(e) => setAddFormData({ ...addFormData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Code / SKU *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DC-789"
                    value={addFormData.code}
                    onChange={(e) => setAddFormData({ ...addFormData, code: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono uppercase focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              {/* Brand & Category Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Authorized Brand *
                  </label>
                  <select
                    required
                    value={addFormData.brand}
                    onChange={(e) => setAddFormData({ ...addFormData, brand: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none cursor-pointer"
                  >
                    <option value="">Select Brand...</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={addFormData.category}
                    onChange={(e) => setAddFormData({ ...addFormData, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none cursor-pointer"
                  >
                    <option value="">Select Category...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Grade / Type & Default Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Grade / Type
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Neutral Cure, High Modulus"
                    value={addFormData.grade}
                    onChange={(e) => setAddFormData({ ...addFormData, grade: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Default Unit (Packaging / Quoting Unit)
                  </label>
                  <select
                    value={addFormData.quoteUnit}
                    onChange={(e) => setAddFormData({ ...addFormData, quoteUnit: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-secondary focus:outline-none bg-white"
                  >
                    {TRADE_UNITS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* CLOUDINARY PRODUCT IMAGES (MULTIPLE & CLIPBOARD PASTE) */}
              <div
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200"
                onPaste={(e) => handlePasteImage(e, false)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                  <label className="block font-bold text-slate-800 uppercase tracking-wider text-xs">
                    Product Images (Cloudinary)
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">Up to 8 Images (PNG, JPG, WebP)</span>
                </div>

                {imagePreviews.length > 0 && (
                  <div className="flex items-center gap-2.5 flex-wrap mb-3">
                    {imagePreviews.map((src, idx) => (
                      <div
                        key={idx}
                        className="relative h-20 w-20 rounded-xl border border-slate-300 p-1 bg-white flex items-center justify-center overflow-hidden shadow-2xs"
                      >
                        <img src={src} alt={`Preview ${idx}`} className="h-full w-full object-contain" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-0.5 right-0.5 bg-rose-600 text-white rounded-full h-4 w-4 flex items-center justify-center text-[10px] cursor-pointer"
                          title="Remove image"
                        >
                          ×
                        </button>
                        {idx === 0 && (
                          <span className="absolute bottom-0 inset-x-0 bg-slate-900/80 text-[8px] font-mono text-white text-center py-0.2">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors shadow-2xs">
                    <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
                    <span>Browse Images...</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImagesSelect}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handlePasteButtonClick(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                    title="Paste copied screenshot or image from clipboard (or press Ctrl + V)"
                  >
                    <span className="material-symbols-outlined text-[16px] text-amber-700">content_paste</span>
                    <span>Paste Image (Ctrl + V)</span>
                  </button>
                </div>
              </div>


              {/* CLOUDINARY TECHNICAL DATASHEET (PDF) */}
              <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200/80">
                <label className="block font-bold text-blue-950 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Technical Datasheet / TDS (Cloudinary)</span>
                  <span className="text-[10px] text-blue-700 font-mono">PDF Document</span>
                </label>

                <div className="flex items-center gap-3 mb-2">
                  {datasheetPreviewName ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-300 text-blue-900 font-mono text-[11px]">
                      <span className="material-symbols-outlined text-[16px] text-blue-600">picture_as_pdf</span>
                      <span className="truncate max-w-[200px]">{datasheetPreviewName}</span>
                      <button
                        type="button"
                        onClick={handleRemoveDatasheet}
                        className="text-rose-500 font-bold ml-1 hover:text-rose-700 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ) : null}
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleDatasheetSelect}
                    className="text-xs file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="addProdDatasheetPhone"
                    checked={addFormData.datasheetRequiresPhone}
                    onChange={(e) =>
                      setAddFormData({ ...addFormData, datasheetRequiresPhone: e.target.checked })
                    }
                    className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                  />
                  <label htmlFor="addProdDatasheetPhone" className="text-blue-900 font-medium cursor-pointer">
                    Require buyer mobile number before downloading datasheet (Lead capture)
                  </label>
                </div>
              </div>

              {/* Pricing & Stock Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pricing Mode
                  </label>
                  <select
                    value={addFormData.pricingMode}
                    onChange={(e) =>
                      setAddFormData({
                        ...addFormData,
                        pricingMode: e.target.value as "quote_only" | "public",
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  >
                    <option value="quote_only">Quote / RFQ Only</option>
                    <option value="public">Public Price</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Selling / Reference Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 450"
                    value={addFormData.priceAmount}
                    onChange={(e) => setAddFormData({ ...addFormData, priceAmount: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Stock Status
                  </label>
                  <select
                    value={addFormData.stockStatus}
                    onChange={(e) =>
                      setAddFormData({ ...addFormData, stockStatus: e.target.value as StockStatus })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="on_request">On Request</option>
                  </select>
                </div>
              </div>

              {/* Pricing Visibility Indicator */}
              <div className="p-3 rounded-xl border text-[11px] font-mono flex items-center justify-between gap-2 -mt-1 bg-slate-50 border-slate-200">
                {addFormData.pricingMode === "public" ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    Public Mode: Price will be shown on the website as ₹{addFormData.priceAmount || "0"} / {addFormData.quoteUnit} + {addFormData.gstPercent}% GST
                  </span>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <span className="text-amber-800 font-semibold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">visibility_off</span>
                      Quote / RFQ Mode: Price is hidden on website (shows &quot;Wholesale Trade RFQ&quot;).
                    </span>
                    {addFormData.priceAmount && (
                      <button
                        type="button"
                        onClick={() => setAddFormData({ ...addFormData, pricingMode: "public" })}
                        className="text-[11px] text-blue-700 font-bold hover:underline cursor-pointer bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200"
                      >
                        Make Public Now →
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Short & Full Description */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Short Highlight Description
                </label>
                <input
                  type="text"
                  placeholder="One-line summary for product card..."
                  value={addFormData.shortDescription}
                  onChange={(e) => setAddFormData({ ...addFormData, shortDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Surfaces &amp; Substrates (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Glass, ACP, Aluminum, UPVC, Concrete"
                  value={addFormData.surfaces}
                  onChange={(e) => setAddFormData({ ...addFormData, surfaces: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              {/* Sizes & Colours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Available Sizes / Packaging (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 300 ml, 600 ml sausage, 20 kg pail"
                    value={addFormData.sizes}
                    onChange={(e) => setAddFormData({ ...addFormData, sizes: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">
                    First size is automatically used as the primary pack size.
                  </p>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Available Colours (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Black, White, Clear, Grey, Bronze"
                    value={addFormData.colours}
                    onChange={(e) => setAddFormData({ ...addFormData, colours: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white py-2">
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
                  <span>{isCreating ? "Uploading to Cloudinary..." : "Create Product"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT PRODUCT MODAL ================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 my-8 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[20px]">edit</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-lg font-bold uppercase text-slate-900">
                    Edit Product
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    SKU: {editingProduct.code} &bull; ID: {editingProduct.id.slice(-6)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {pasteNotification && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <span className="material-symbols-outlined text-[18px] text-emerald-600">content_paste</span>
                <span>{pasteNotification}</span>
              </div>
            )}

            {actionError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{actionError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4 text-xs">
              {/* Product Name & Code */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Code / SKU *
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.code}
                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono uppercase focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              {/* Brand & Category Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Authorized Brand *
                  </label>
                  <select
                    required
                    value={editFormData.brand}
                    onChange={(e) => setEditFormData({ ...editFormData, brand: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none cursor-pointer"
                  >
                    <option value="">Select Brand...</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={editFormData.category}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none cursor-pointer"
                  >
                    <option value="">Select Category...</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Grade / Type & Default Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Grade / Type
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Neutral Cure, High Modulus"
                    value={editFormData.grade}
                    onChange={(e) => setEditFormData({ ...editFormData, grade: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Default Unit (Packaging / Quoting Unit)
                  </label>
                  <select
                    value={editFormData.quoteUnit}
                    onChange={(e) => setEditFormData({ ...editFormData, quoteUnit: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-secondary focus:outline-none bg-white"
                  >
                    {TRADE_UNITS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* CLOUDINARY PRODUCT IMAGES (EDIT, REPLACE & CLIPBOARD PASTE) */}
              <div
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200"
                onPaste={(e) => handlePasteImage(e, true)}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2.5">
                  <div>
                    <label className="block font-bold text-slate-800 uppercase tracking-wider text-xs">
                      Product Images (Cloudinary)
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Upload from disk, paste screenshot directly (<kbd className="px-1 py-0.2 bg-slate-200 text-slate-700 rounded font-bold text-[9px]">Ctrl+V</kbd>), or replace individual photos.
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono self-start sm:self-auto">
                    Up to 8 Images
                  </span>
                </div>

                {/* Hidden replace file input */}
                <input
                  type="file"
                  ref={replaceFileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleReplaceFileInputChange}
                />

                {/* Existing Images Gallery */}
                {existingImages.length > 0 && (
                  <div className="mb-3.5">
                    <p className="text-[10px] font-mono text-slate-600 mb-1.5 font-bold uppercase flex items-center justify-between">
                      <span>Current Saved Images ({existingImages.length}):</span>
                      <span className="text-[9px] text-slate-400 font-normal">Replaced/deleted photos are purged from Cloudinary</span>
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      {existingImages.map((img, idx) => (
                        <div
                          key={`existing-${idx}`}
                          className="relative h-20 w-20 rounded-xl border border-slate-300 p-1 bg-white flex flex-col items-center justify-center overflow-hidden group shadow-2xs hover:border-secondary transition-all"
                        >
                          <img
                            src={img.url}
                            alt={img.alt || `Product Image ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />

                          {/* Hover action bar */}
                          <div className="absolute inset-0 bg-slate-900/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                            <button
                              type="button"
                              onClick={() => handleReplaceExistingImageClick(idx)}
                              className="w-full text-[9px] font-bold py-0.5 rounded bg-secondary hover:bg-secondary-fixed text-slate-950 uppercase cursor-pointer"
                              title="Replace this image with a new file"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveExistingImage(idx)}
                              className="w-full text-[9px] font-bold py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white uppercase cursor-pointer"
                              title="Remove and delete from Cloudinary upon save"
                            >
                              Delete
                            </button>
                          </div>

                          {/* Delete × button always accessible */}
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingImage(idx)}
                            className="absolute top-0.5 right-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full h-4 w-4 flex items-center justify-center text-[10px] font-bold cursor-pointer transition-colors shadow-xs"
                            title="Remove image"
                          >
                            ×
                          </button>

                          {idx === 0 && (
                            <span className="absolute bottom-0 inset-x-0 bg-slate-900/90 text-[8px] font-mono text-white text-center py-0.2">
                              Cover
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Newly Added Images Previews */}
                {editImagePreviews.length > 0 && (
                  <div className="mb-3.5">
                    <p className="text-[10px] font-mono text-emerald-700 mb-1.5 font-bold uppercase flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">cloud_upload</span>
                      <span>New Images Ready to Upload ({editImagePreviews.length}):</span>
                    </p>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {editImagePreviews.map((src, idx) => (
                        <div
                          key={`new-${idx}`}
                          className="relative h-20 w-20 rounded-xl border-2 border-dashed border-emerald-500 p-1 bg-white flex items-center justify-center overflow-hidden shadow-2xs"
                        >
                          <img
                            src={src}
                            alt={`New Upload ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveNewImage(idx)}
                            className="absolute top-0.5 right-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full h-4 w-4 flex items-center justify-center text-[10px] font-bold cursor-pointer transition-colors shadow-xs"
                            title="Remove new image"
                          >
                            ×
                          </button>
                          <span className="absolute bottom-0 inset-x-0 bg-emerald-700/90 text-[8px] font-mono text-white text-center py-0.2">
                            New
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload & Clipboard Toolbar */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors shadow-2xs">
                    <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
                    <span>Browse Image Files...</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleEditImagesSelect}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handlePasteButtonClick(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                    title="Paste copied screenshot or image from clipboard (or press Ctrl + V)"
                  >
                    <span className="material-symbols-outlined text-[16px] text-amber-700">content_paste</span>
                    <span>Paste from Clipboard (Ctrl + V)</span>
                  </button>

                  <span className="text-[10px] text-slate-500 font-mono">
                    Any screenshot or copied picture can be pasted instantly.
                  </span>
                </div>
              </div>


              {/* CLOUDINARY TECHNICAL DATASHEET (PDF) */}
              <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200/80">
                <label className="block font-bold text-blue-950 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Technical Datasheet / TDS (Cloudinary)</span>
                  <span className="text-[10px] text-blue-700 font-mono">PDF Document</span>
                </label>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-2">
                  {editDatasheetPreviewName ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-300 text-blue-900 font-mono text-[11px]">
                      <span className="material-symbols-outlined text-[16px] text-blue-600">picture_as_pdf</span>
                      <span className="truncate max-w-[200px]">{editDatasheetPreviewName}</span>
                      <button
                        type="button"
                        onClick={handleRemoveEditDatasheet}
                        className="text-rose-500 font-bold ml-1 hover:text-rose-700 cursor-pointer"
                        title="Remove new datasheet"
                      >
                        ×
                      </button>
                    </div>
                  ) : existingDatasheetUrl ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={existingDatasheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-300 text-blue-900 hover:text-blue-700 font-mono text-[11px] transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px] text-blue-600">picture_as_pdf</span>
                        <span>View Current TDS</span>
                        <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setExistingDatasheetUrl(null)}
                        className="px-2 py-1 text-[11px] text-rose-600 hover:text-rose-800 font-bold rounded-lg border border-rose-200 hover:bg-rose-50 cursor-pointer"
                      >
                        Remove TDS
                      </button>
                    </div>
                  ) : null}

                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleEditDatasheetSelect}
                    className="text-xs file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="editProdDatasheetPhone"
                    checked={editFormData.datasheetRequiresPhone}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, datasheetRequiresPhone: e.target.checked })
                    }
                    className="rounded border-blue-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                  />
                  <label htmlFor="editProdDatasheetPhone" className="text-blue-900 font-medium cursor-pointer">
                    Require buyer mobile number before downloading datasheet (Lead capture)
                  </label>
                </div>
              </div>

              {/* Pricing & Stock Status */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pricing Mode
                  </label>
                  <select
                    value={editFormData.pricingMode}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        pricingMode: e.target.value as "quote_only" | "public",
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  >
                    <option value="quote_only">Quote / RFQ Only</option>
                    <option value="public">Public Price</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Selling / Reference Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 450"
                    value={editFormData.priceAmount}
                    onChange={(e) => setEditFormData({ ...editFormData, priceAmount: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    MRP (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 600"
                    value={editFormData.mrp}
                    onChange={(e) => setEditFormData({ ...editFormData, mrp: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Stock Status
                  </label>
                  <select
                    value={editFormData.stockStatus}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, stockStatus: e.target.value as StockStatus })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-secondary focus:outline-none"
                  >
                    <option value="in_stock">🟢 In Stock</option>
                    <option value="low_stock">🟡 Low Stock</option>
                    <option value="out_of_stock">🔴 Out of Stock</option>
                    <option value="on_request">🔵 On Request</option>
                  </select>
                </div>
              </div>

              {/* Pricing Visibility Indicator */}
              <div className="p-3 rounded-xl border text-[11px] font-mono flex items-center justify-between gap-2 -mt-1 bg-slate-50 border-slate-200">
                {editFormData.pricingMode === "public" ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    Public Mode: Price will be shown on the website as ₹{editFormData.priceAmount || "0"} / {editFormData.quoteUnit} + {editFormData.gstPercent}% GST
                  </span>
                ) : (
                  <div className="flex items-center justify-between w-full">
                    <span className="text-amber-800 font-semibold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">visibility_off</span>
                      Quote / RFQ Mode: Price is hidden on website (shows &quot;Wholesale Trade RFQ&quot;).
                    </span>
                    {editFormData.priceAmount && (
                      <button
                        type="button"
                        onClick={() => setEditFormData({ ...editFormData, pricingMode: "public" })}
                        className="text-[11px] text-blue-700 font-bold hover:underline cursor-pointer bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200"
                      >
                        Make Public Now →
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Short & Full Description */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Short Highlight Description
                </label>
                <input
                  type="text"
                  placeholder="One-line summary for product card..."
                  value={editFormData.shortDescription}
                  onChange={(e) => setEditFormData({ ...editFormData, shortDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Detailed Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Key features, applications, cure type, performance characteristics..."
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Main Use / Recommended Application
                </label>
                <input
                  type="text"
                  placeholder="e.g. Structural glazing, weathersealing, expansion joints"
                  value={editFormData.mainUse}
                  onChange={(e) => setEditFormData({ ...editFormData, mainUse: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Surfaces &amp; Substrates (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Glass, ACP, Aluminum, UPVC, Concrete"
                  value={editFormData.surfaces}
                  onChange={(e) => setEditFormData({ ...editFormData, surfaces: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                />
              </div>

              {/* Sizes & Colours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Available Sizes / Packaging (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 300 ml, 600 ml sausage, 20 kg pail"
                    value={editFormData.sizes}
                    onChange={(e) => setEditFormData({ ...editFormData, sizes: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">
                    Shown as selectable packaging options on product page. First size is used as the primary pack size.
                  </p>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Available Colours (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Black, White, Clear, Grey, Bronze"
                    value={editFormData.colours}
                    onChange={(e) => setEditFormData({ ...editFormData, colours: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              {/* Compliance Standards & Search Keywords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Standards / Badges (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ASTM C1184, IS 2553, ETA Option 1"
                    value={editFormData.standards}
                    onChange={(e) => setEditFormData({ ...editFormData, standards: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Search Keywords / Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. structural silicone, dow, neutral cure, 789"
                    value={editFormData.searchKeywords}
                    onChange={(e) => setEditFormData({ ...editFormData, searchKeywords: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>

              {/* Merchandising Flags (Popular & Featured) */}
              <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editFormData.isPopular}
                    onChange={(e) => setEditFormData({ ...editFormData, isPopular: e.target.checked })}
                    className="rounded border-amber-300 text-amber-500 focus:ring-amber-400 h-4 w-4"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block text-xs">Popular Item (Showcase on /products)</span>
                    <span className="text-[11px] text-slate-500 block">Shown in &quot;Core items, ready to quote&quot; section</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editFormData.isFeatured}
                    onChange={(e) => setEditFormData({ ...editFormData, isFeatured: e.target.checked })}
                    className="rounded border-amber-300 text-amber-500 focus:ring-amber-400 h-4 w-4"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block text-xs">Featured Item</span>
                    <span className="text-[11px] text-slate-500 block">Highlighted in homepage and priority catalog showcases</span>
                  </div>
                </label>
              </div>

              {/* TECHNICAL SPECIFICATIONS TABLE (DYNAMIC ROWS) */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between mb-2.5">
                  <div>
                    <label className="block font-bold text-slate-800 uppercase tracking-wider text-xs">
                      Technical Specifications (Table)
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Edit or fix product specifications shown on cards and detail sheets
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddEditSpecRow}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-2xs"
                  >
                    <span className="material-symbols-outlined text-[15px]">add</span>
                    <span>Add Spec Row</span>
                  </button>
                </div>

                {editFormData.specs.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-white text-center text-slate-400">
                    <span className="material-symbols-outlined text-[24px] mb-1">list_alt</span>
                    <p className="text-[11px]">No technical specification rows added yet.</p>
                    <button
                      type="button"
                      onClick={handleAddEditSpecRow}
                      className="mt-1.5 text-xs font-bold text-secondary hover:underline cursor-pointer"
                    >
                      + Add Specification Row (e.g. Cure Type, Specific Gravity, Cure Time)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {editFormData.specs.map((row, sIdx) => (
                      <div
                        key={sIdx}
                        className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 shadow-2xs"
                      >
                        <input
                          type="text"
                          placeholder="Specification (e.g. Cure Type, Shore A, VOC)"
                          value={row.label}
                          onChange={(e) => handleUpdateEditSpecRow(sIdx, "label", e.target.value)}
                          className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium focus:border-secondary focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. Neutral, 38, < 50 g/L)"
                          value={row.value}
                          onChange={(e) => handleUpdateEditSpecRow(sIdx, "value", e.target.value)}
                          className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-secondary focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveEditSpecRow(sIdx)}
                          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors"
                          title="Remove this specification row"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>


              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 sticky bottom-0 bg-white py-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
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

      {/* ================= DELETE PRODUCT CONFIRMATION MODAL ================= */}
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
            </p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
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
