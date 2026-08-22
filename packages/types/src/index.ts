/** Shared domain types used across web, api and mobile. */
export type Role =
  | "CUSTOMER"
  | "ADMIN"
  | "STORE_MANAGER"
  | "INVENTORY_MANAGER"
  | "DELIVERY_AGENT"
  | "SUPPORT_AGENT";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "PACKED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED"
  | "REFUNDED";

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  errorCode?: string;
  requestId?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
