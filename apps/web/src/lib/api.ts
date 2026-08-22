/**
 * Thin API client for the Sufyan Store backend.
 * Base URL comes from NEXT_PUBLIC_API_URL (see .env.example).
 */
const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

const TOKEN_KEY = "sufyan_access_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string): void {
  if (typeof window !== "undefined") window.localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(TOKEN_KEY);
}

interface ApiResult<T> {
  success: boolean;
  data?: T;
  message?: string;
  errorCode?: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    cache: "no-store",
  });

  let body: ApiResult<T>;
  try {
    body = (await res.json()) as ApiResult<T>;
  } catch {
    throw new Error(`Request failed (${res.status})`);
  }

  if (!res.ok || body.success === false) {
    throw new Error(body.message || `Request failed (${res.status})`);
  }
  return body.data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(data ?? {}) }),
  patch: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(data ?? {}) }),
  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

// ---- Domain types (kept in sync with the API) ----
export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  price: string;
  discountPrice: string | null;
  unit: string;
  ratingAvg: number;
  images: { url: string; alt?: string }[];
  category?: { name: string; slug: string };
  brand?: { name: string; slug: string } | null;
}

export interface Paginated<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

// ---- Admin: file upload (multipart) ----
export async function uploadFile(file: File): Promise<{ url: string; filename: string }> {
  const token = getToken();
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch(`${BASE}/uploads`, {
    method: "POST",
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: fd,
  });
  let body: ApiResult<{ url: string; filename: string }>;
  try {
    body = (await res.json()) as ApiResult<{ url: string; filename: string }>;
  } catch {
    throw new Error(`Upload failed (${res.status})`);
  }
  if (!res.ok || body.success === false) throw new Error(body.message || `Upload failed (${res.status})`);
  return body.data as { url: string; filename: string };
}

export interface MeUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AdminProductListItem {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: string;
  discountPrice: string | null;
  status: string;
  isFeatured: boolean;
  images: { url: string }[];
  category?: { name: string } | null;
  brand?: { name: string } | null;
  inventory?: { quantity: number } | null;
}

export interface AdminProductFull extends AdminProductListItem {
  description: string | null;
  shortDescription: string | null;
  unit: string;
  taxPercent: string;
  tags: string[];
  categoryId: string;
  brandId: string | null;
  images: { url: string; alt?: string }[];
  inventory?: { quantity: number } | null;
}
