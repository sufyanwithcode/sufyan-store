"use client";
import { create } from "zustand";
import { api, getToken } from "./api";

interface CartLine {
  id: string;
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  variantName: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface CartState {
  items: CartLine[];
  subtotal: number;
  loading: boolean;
  refresh: () => Promise<void>;
  add: (productId: string, quantity?: number) => Promise<void>;
  updateQty: (id: string, quantity: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useCart = create<CartState>((set, get) => ({
  items: [],
  subtotal: 0,
  loading: false,
  refresh: async () => {
    if (!getToken()) return;
    set({ loading: true });
    try {
      const data = await api.get<{ items: CartLine[]; subtotal: number }>("/cart");
      set({ items: data.items, subtotal: data.subtotal });
    } catch {
      /* not logged in or empty */
    } finally {
      set({ loading: false });
    }
  },
  add: async (productId, quantity = 1) => {
    await api.post("/cart/items", { productId, quantity });
    await get().refresh();
  },
  updateQty: async (id, quantity) => {
    await api.patch(`/cart/items/${id}`, { quantity });
    await get().refresh();
  },
  remove: async (id) => {
    await api.del(`/cart/items/${id}`);
    await get().refresh();
  },
}));
