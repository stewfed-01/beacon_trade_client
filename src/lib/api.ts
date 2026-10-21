import type {
  ProductsPageData,
  ProductDTO,
  CategoryDTO,
  BrandDTO,
  ProjectCardDTO,
  ProjectDTO,
  SolutionsPageData,
  ApplicationDTO,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "http://localhost:8000";

// Cache duration for public content (30s ISR allows instant client navigation while staying fresh)
const PUBLIC_REVALIDATE = 30;

/**
 * Fetches the complete dataset for the main /products directory page from MongoDB.
 */
export async function fetchProductsPageData(): Promise<ProductsPageData> {
  try {
    const res = await fetch(`${API_BASE}/api/products/page-data`, {
      next: { revalidate: PUBLIC_REVALIDATE },
    });
    if (!res.ok) throw new Error(`Backend returned HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) {
      return json.data;
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn("⚠️ [API] Could not fetch products page data from backend server:", error);
    return {
      categories: [],
      popular: [],
      searchIndex: [],
      brands: [],
      rules: [],
    };
  }
}

/**
 * Fetches all products and metadata for a specific category slug from MongoDB.
 */
export async function fetchCategoryProducts(
  categorySlug: string
): Promise<{ category: CategoryDTO; products: ProductDTO[] } | null> {
  try {
    const res = await fetch(
      `${API_BASE}/api/products/category/${encodeURIComponent(categorySlug)}`,
      { next: { revalidate: PUBLIC_REVALIDATE } }
    );
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Backend returned HTTP ${res.status}`);
    }
    const json = await res.json();
    if (json.success && json.category && json.products) {
      return { category: json.category, products: json.products };
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn(`⚠️ [API] Could not fetch category "${categorySlug}" from backend server:`, error);
    return null;
  }
}

/**
 * Fetches single product by slug, code or ID from MongoDB.
 */
export async function fetchProductByIdentifier(identifier: string): Promise<ProductDTO | null> {
  try {
    const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(identifier)}`, {
      next: { revalidate: PUBLIC_REVALIDATE },
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Backend returned HTTP ${res.status}`);
    }
    const json = await res.json();
    if (json.success && json.data) {
      return json.data;
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn(`⚠️ [API] Could not fetch product "${identifier}" from backend server:`, error);
    return null;
  }
}

/**
 * Fetches full or filtered product list from MongoDB.
 */
export async function fetchAllProducts(params?: {
  category?: string;
  brand?: string;
  search?: string;
  noCache?: boolean;
}): Promise<ProductDTO[]> {
  try {
    const query = new URLSearchParams();
    if (params?.category) query.set("category", params.category);
    if (params?.brand) query.set("brand", params.brand);
    if (params?.search) query.set("search", params.search);
    query.set("limit", "0");

    const fetchOptions: RequestInit = params?.noCache
      ? { cache: "no-store" }
      : { next: { revalidate: PUBLIC_REVALIDATE } };

    const res = await fetch(`${API_BASE}/api/products?${query.toString()}`, fetchOptions);
    if (!res.ok) throw new Error(`Backend returned HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data;
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn("⚠️ [API] Could not fetch products list from backend server:", error);
    return [];
  }
}

/**
 * Fetches all authorized brands from MongoDB.
 */
export async function fetchBrands(params?: {
  hasProducts?: boolean;
  sort?: string;
}): Promise<BrandDTO[]> {
  try {
    const query = new URLSearchParams();
    if (params?.hasProducts) query.set("hasProducts", "true");
    if (params?.sort) query.set("sort", params.sort);

    const res = await fetch(`${API_BASE}/api/brands?${query.toString()}`, {
      next: { revalidate: PUBLIC_REVALIDATE },
    });
    if (!res.ok) throw new Error(`Backend returned HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data;
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn("⚠️ [API] Could not fetch brands from backend server:", error);
    return [];
  }
}

/**
 * Fetches single brand details and its products by slug or ID from MongoDB.
 */
export async function fetchBrandBySlug(
  slug: string
): Promise<{ brand: BrandDTO; products: ProductDTO[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/api/brands/${encodeURIComponent(slug)}`, {
      next: { revalidate: PUBLIC_REVALIDATE },
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Backend returned HTTP ${res.status}`);
    }
    const json = await res.json();
    if (json.success && json.brand && json.products) {
      return { brand: json.brand, products: json.products };
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn(`⚠️ [API] Could not fetch brand "${slug}" from backend server:`, error);
    return null;
  }
}

/**
 * Fetches all published showcase projects from MongoDB.
 */
export async function fetchProjects(params?: {
  kind?: string;
  application?: string;
  featured?: boolean;
}): Promise<ProjectCardDTO[]> {
  try {
    const query = new URLSearchParams();
    if (params?.kind) query.set("kind", params.kind);
    if (params?.application) query.set("application", params.application);
    if (params?.featured) query.set("featured", "true");

    const res = await fetch(`${API_BASE}/api/projects?${query.toString()}`, {
      next: { revalidate: PUBLIC_REVALIDATE },
    });
    if (!res.ok) throw new Error(`Backend returned HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data;
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn("⚠️ [API] Could not fetch projects from backend server:", error);
    return [];
  }
}

/**
 * Fetches single project case study by slug or ID from MongoDB.
 */
export async function fetchProjectBySlug(slug: string): Promise<ProjectDTO | null> {
  try {
    const res = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(slug)}`, {
      next: { revalidate: PUBLIC_REVALIDATE },
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Backend returned HTTP ${res.status}`);
    }
    const json = await res.json();
    if (json.success && json.data) {
      return json.data;
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn(`⚠️ [API] Could not fetch project "${slug}" from backend server:`, error);
    return null;
  }
}

/**
 * Fetches solutions by application page dataset from MongoDB.
 */
export async function fetchSolutionsPageData(): Promise<SolutionsPageData> {
  try {
    const res = await fetch(`${API_BASE}/api/applications/solutions-page-data`, {
      next: { revalidate: PUBLIC_REVALIDATE },
    });
    if (!res.ok) throw new Error(`Backend returned HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) {
      return json.data;
    }
    throw new Error("Invalid API payload structure");
  } catch (error) {
    console.warn("⚠️ [API] Could not fetch solutions page data from backend server:", error);
    return {
      applications: [],
      rules: [],
      projects: [],
      categories: [],
    };
  }
}

/**
 * Fetch all applications (public)
 */
export async function fetchApplications(options?: {
  all?: boolean;
  search?: string;
}): Promise<ApplicationDTO[]> {
  try {
    const params = new URLSearchParams();
    if (options?.all) params.append("all", "true");
    if (options?.search) params.append("search", options.search);

    const res = await fetch(`${API_BASE}/api/applications?${params.toString()}`, {
      next: { revalidate: options?.all ? 0 : PUBLIC_REVALIDATE },
    });
    if (!res.ok) throw new Error(`Backend returned HTTP ${res.status}`);
    const json = await res.json();
    return json.success && Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.warn("⚠️ [API] Could not fetch applications:", error);
    return [];
  }
}

/**
 * Fetch all applications for admin dashboard (bypasses cache)
 */
export async function fetchAdminApplicationsApi(
  token: string,
  options: { all?: boolean; search?: string } = { all: true }
): Promise<{ success: boolean; data: ApplicationDTO[]; message?: string }> {
  try {
    const params = new URLSearchParams();
    if (options.all !== false) params.append("all", "true");
    if (options.search) params.append("search", options.search);

    const res = await fetch(`${API_BASE}/api/applications?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    const json = await res.json();
    return {
      success: res.ok && json.success,
      data: Array.isArray(json.data) ? json.data : [],
      message: json.message,
    };
  } catch (error: any) {
    console.warn("⚠️ [API] Could not fetch admin applications:", error);
    return {
      success: false,
      data: [],
      message: error.message || "Failed to reach backend server.",
    };
  }
}

/**
 * Create a new application / solution set (admin)
 */
export async function createAdminApplicationApi(
  token: string,
  data: Record<string, any>
): Promise<{ success: boolean; data?: ApplicationDTO; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update an existing application / solution set (admin)
 */
export async function updateAdminApplicationApi(
  token: string,
  id: string,
  data: Record<string, any>
): Promise<{ success: boolean; data?: ApplicationDTO; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/applications/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Delete an application / solution set (admin)
 */
export async function deleteAdminApplicationApi(
  token: string,
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/applications/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export interface CreateLeadPayload {
  name: string;
  phone: string;
  email?: string;
  company?: string;
  city?: string;
  subject?: string;
  message?: string;
  source?: string;
  pageUrl?: string;
  attribution?: {
    page?: string;
    referrer?: string;
  };
}

/**
 * Submits a new customer inquiry / lead
 */
export async function submitLead(
  payload: CreateLeadPayload
): Promise<{ success: boolean; message?: string; leadId?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Submission failed with status ${res.status}`);
    }

    return {
      success: true,
      message: json.message || "Thank you! We have received your inquiry.",
      leadId: json.data?.id,
    };
  } catch (error: any) {
    console.error("❌ [API] Lead submission failed:", error);
    return {
      success: false,
      message: error.message || "Failed to submit inquiry. Please try WhatsApp directly.",
    };
  }
}

export const submitContactLead = submitLead;

export interface SubmitQuotePayload {
  name: string;
  phone: string;
  email?: string;
  company?: string;
  city?: string;
  area?: string;
  notes?: string;
  division?: string;
  channel?: "website_form" | "whatsapp" | "manual";
  items?: Array<{
    productId?: string;
    product?: string;
    name: string;
    code?: string;
    brandName?: string;
    quantity: number;
    unit?: string;
    size?: string;
    colour?: string;
    note?: string;
  }>;
}

/**
 * Submits an RFQ quote request directly to the quotes collection
 */
export async function submitQuoteApi(
  payload: SubmitQuotePayload
): Promise<{ success: boolean; message?: string; quoteNumber?: string; quoteId?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/quotes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Quote submission failed with status ${res.status}`);
    }

    return {
      success: true,
      message: json.message || "Thank you! Your quote request has been received.",
      quoteNumber: json.data?.quoteNumber,
      quoteId: json.data?.id,
    };
  } catch (error: any) {
    console.error("❌ [API] Quote submission failed:", error);
    return {
      success: false,
      message: error.message || "Failed to submit quote request. Please try again or WhatsApp directly.",
    };
  }
}


/* =========================================================================
 * ADMIN AUTH & MANAGEMENT API HELPERS
 * ========================================================================= */

/**
 * Authenticate admin against backend environment variables
 */
export async function loginAdminApi(credentials: {
  id: string;
  password: string;
}): Promise<{ success: boolean; token?: string; message?: string; user?: any }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    const json = await res.json();

    if (!res.ok || !json.success) {
      return {
        success: false,
        message: json.message || "Invalid Admin ID or Password. Check server .env settings.",
      };
    }

    return {
      success: true,
      token: json.token,
      message: json.message,
      user: json.user,
    };
  } catch (error: any) {
    return { success: false, message: error.message || "Failed to reach authentication server." };
  }
}

/**
 * Verify admin session token
 */
export async function verifyAdminTokenApi(token: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/verify`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const json = await res.json();
    return !!(res.ok && json.success && json.valid);
  } catch {
    return false;
  }
}

/**
 * Fetch overview dashboard statistics for admin
 */
export async function fetchAdminStatsApi(token: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/stats?t=${Date.now()}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      return json.data;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fetch all CRM leads for admin
 */
export async function fetchAdminLeadsApi(
  token: string,
  params?: { status?: string; source?: string; search?: string }
): Promise<{ success: boolean; data: any[]; count: number; total: number }> {
  try {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.source) query.set("source", params.source);
    if (params?.search) query.set("search", params.search);

    const res = await fetch(`${API_BASE}/api/leads?${query.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      return { success: true, data: json.data || [], count: json.count || 0, total: json.total || 0 };
    }
    return { success: false, data: [], count: 0, total: 0 };
  } catch {
    return { success: false, data: [], count: 0, total: 0 };
  }
}

/**
 * Update lead status
 */
export async function updateAdminLeadStatusApi(
  token: string,
  id: string,
  status: string,
  note?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/leads/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, note }),
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Add note to a lead
 */
export async function addAdminLeadNoteApi(
  token: string,
  id: string,
  text: string,
  byName?: string
): Promise<{ success: boolean; data?: any[] }> {
  try {
    const res = await fetch(`${API_BASE}/api/leads/${id}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text, byName }),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data };
  } catch {
    return { success: false };
  }
}

/**
 * Quick update of product stock status
 */
export async function updateAdminProductStockApi(
  token: string,
  id: string,
  status: string,
  note?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/products/${id}/stock`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, note }),
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Upload single asset (image, brand certificate, datasheet, or document) to Cloudinary
 */
export async function uploadAssetApi(
  token: string,
  file: File | Blob,
  category: "certificates" | "brands" | "products" | "datasheets" | "projects" | "applications" | "general" = "general",
  customFilename?: string
): Promise<{ success: boolean; asset?: any; mediaAsset?: any; fileAsset?: any; message?: string }> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);
    if (customFilename) {
      formData.append("customFilename", customFilename);
    }

    const res = await fetch(`${API_BASE}/api/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    const json = await res.json();
    return {
      success: res.ok && json.success,
      asset: json.asset,
      mediaAsset: json.mediaAsset,
      fileAsset: json.fileAsset,
      message: json.message,
    };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Delete asset from Cloudinary (admin)
 */
export async function deleteAssetApi(
  token: string,
  publicIdOrUrl: string,
  resourceType: "image" | "raw" | "video" = "image"
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/upload`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ public_id: publicIdOrUrl, resource_type: resourceType }),
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Create product (admin) - supports JSON or FormData with images/datasheet
 */

export async function createAdminProductApi(
  token: string,
  data: Record<string, any> | FormData
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${API_BASE}/api/products`, {
      method: "POST",
      headers,
      body: isFormData ? data : JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update product details (admin) - supports JSON or FormData with images/datasheet
 */
export async function updateAdminProductApi(
  token: string,
  id: string,
  data: Record<string, any> | FormData
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${API_BASE}/api/products/${id}`, {
      method: "PUT",
      headers,
      body: isFormData ? data : JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Delete product (admin)
 */
export async function deleteAdminProductApi(
  token: string,
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/products/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Create brand (admin) - supports JSON or FormData with logo/certificate
 */
export async function createAdminBrandApi(
  token: string,
  data: Record<string, any> | FormData
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${API_BASE}/api/brands`, {
      method: "POST",
      headers,
      body: isFormData ? data : JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update brand details (admin) - supports JSON or FormData with logo/certificate
 */
export async function updateAdminBrandApi(
  token: string,
  id: string,
  data: Record<string, any> | FormData
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${API_BASE}/api/brands/${id}`, {
      method: "PUT",
      headers,
      body: isFormData ? data : JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Delete brand (admin)
 */
export async function deleteAdminBrandApi(
  token: string,
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/brands/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Create project (admin)
 */
export async function createAdminProjectApi(
  token: string,
  data: Record<string, any>
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/projects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update project details (admin)
 */
export async function updateAdminProjectApi(
  token: string,
  id: string,
  data: Record<string, any>
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/projects/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Delete project (admin)
 */
export async function deleteAdminProjectApi(
  token: string,
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/projects/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Delete lead / inquiry / quote (admin)
 */
export async function deleteAdminLeadApi(
  token: string,
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/leads/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update lead / inquiry / quote details (admin)
 */
export async function updateAdminLeadApi(
  token: string,
  id: string,
  data: Record<string, any>
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/leads/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Fetch quotes directly from quotes collection (admin)
 */
export async function fetchAdminQuotesApi(
  token: string,
  params?: { status?: string; search?: string; page?: number; limit?: number }
): Promise<{ success: boolean; data: any[]; count: number; total: number }> {
  try {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.search) query.set("search", params.search);
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));

    const res = await fetch(`${API_BASE}/api/quotes?${query.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      return { success: true, data: json.data || [], count: json.count || 0, total: json.total || 0 };
    }
    return { success: false, data: [], count: 0, total: 0 };
  } catch {
    return { success: false, data: [], count: 0, total: 0 };
  }
}

/**
 * Update quote status (admin)
 */
export async function updateAdminQuoteStatusApi(
  token: string,
  id: string,
  status: string,
  note?: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/quotes/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, note }),
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Add note to a quote (admin)
 */
export async function addAdminQuoteNoteApi(
  token: string,
  id: string,
  text: string,
  byName?: string
): Promise<{ success: boolean; data?: any[] }> {
  try {
    const res = await fetch(`${API_BASE}/api/quotes/${id}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text, byName }),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data };
  } catch {
    return { success: false };
  }
}

/**
 * Delete a quote (admin)
 */
export async function deleteAdminQuoteApi(
  token: string,
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/quotes/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update quote details (admin)
 */
export async function updateAdminQuoteApi(
  token: string,
  id: string,
  data: Record<string, any>
): Promise<{ success: boolean; data?: any; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/quotes/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export interface AdminCounterData {
  year: number;
  counterName: string;
  currentSeq: number;
  nextSeq: number;
  nextQuoteNumber: string;
}

/**
 * Fetch quote counter status (admin)
 */
export async function fetchAdminCounterApi(
  token: string,
  year?: number
): Promise<{ success: boolean; data?: AdminCounterData; message?: string }> {
  try {
    const url = year ? `${API_BASE}/api/admin/counter?year=${year}` : `${API_BASE}/api/admin/counter`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update quote sequence counter and year (admin)
 */
export async function updateAdminCounterApi(
  token: string,
  data: { year: number; seq: number }
): Promise<{ success: boolean; data?: AdminCounterData; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/counter`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/* ========================================================
   Customer CRM Admin APIs
   ======================================================== */

export interface CustomerNote {
  _id?: string;
  text: string;
  byName?: string;
  at: string;
}

export interface CustomerDTO {
  _id: string;
  name: string;
  company?: string;
  type: string;
  phone: string;
  altPhones?: string[];
  email?: string;
  city?: string;
  address?: string;
  gstin?: string;
  firstSource?: string;
  notes?: CustomerNote[];
  tags?: string[];
  stats: {
    leads: number;
    quotes: number;
    orders: number;
    lastEnquiryAt?: string;
    lastOrderAt?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  sameNameCount?: number;
  hasSameName?: boolean;
}

export interface CustomerDetailDTO extends CustomerDTO {
  sameNameCustomers?: CustomerDTO[];
  quotes?: any[];
  leads?: any[];
}

export interface FetchCustomersResult {
  success: boolean;
  total: number;
  page?: number;
  totalPages?: number;
  duplicateNamesCount: number;
  data: CustomerDTO[];
  message?: string;
}

/**
 * Fetch all customers with optional search, type filter, and sameNameOnly filter
 */
export async function fetchAdminCustomersApi(
  token: string,
  params: Record<string, string> = {}
): Promise<FetchCustomersResult> {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/api/customers?${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return {
      success: res.ok && json.success,
      total: json.total || 0,
      page: json.page || 1,
      totalPages: json.totalPages || 1,
      duplicateNamesCount: json.duplicateNamesCount || 0,
      data: json.data || [],
      message: json.message,
    };
  } catch (error: any) {
    return {
      success: false,
      total: 0,
      duplicateNamesCount: 0,
      data: [],
      message: error.message,
    };
  }
}

/**
 * Fetch a single customer's full profile including linked quotes/leads and same-name customers
 */
export async function fetchAdminCustomerByIdApi(
  token: string,
  id: string
): Promise<{ success: boolean; data?: CustomerDetailDTO; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/customers/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Update customer details
 */
export async function updateAdminCustomerApi(
  token: string,
  id: string,
  data: Partial<CustomerDTO>
): Promise<{ success: boolean; data?: CustomerDTO; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/customers/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Add an internal note to customer profile
 */
export async function addAdminCustomerNoteApi(
  token: string,
  id: string,
  text: string,
  byName?: string
): Promise<{ success: boolean; data?: CustomerNote[]; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/customers/${id}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text, byName }),
    });
    const json = await res.json();
    return { success: res.ok && json.success, data: json.data, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Delete a customer record
 */
export async function deleteAdminCustomerApi(
  token: string,
  id: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/customers/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = await res.json();
    return { success: res.ok && json.success, message: json.message };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

/**
 * Triggers on-demand Next.js ISR cache revalidation for specified paths.
 */
export async function triggerRevalidation(paths: string[] = []): Promise<void> {
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paths }),
    });
  } catch (error) {
    console.warn("⚠️ [Revalidation] Could not trigger on-demand cache revalidation:", error);
  }
}



