import { useSyncExternalStore } from "react";
import {
  readAdminState,
  subscribeAdminState,
  updateAdminState,
  type AdminBanner,
  type AdminCategory,
  type AdminProduct,
  type AdminSettings,
  type AdminState,
} from "@/lib/admin-store";

const serverSnapshot = readAdminState();

export function useAdminState(): AdminState {
  return useSyncExternalStore(
    subscribeAdminState,
    readAdminState,
    () => serverSnapshot,
  );
}

export function saveProduct(product: AdminProduct) {
  updateAdminState((state) => {
    const exists = state.products.some((p) => p.id === product.id);
    return {
      ...state,
      products: exists
        ? state.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...state.products],
    };
  });
}

export function deleteProduct(id: string) {
  updateAdminState((state) => ({
    ...state,
    products: state.products.filter((p) => p.id !== id),
  }));
}

export function saveCategory(category: AdminCategory) {
  updateAdminState((state) => {
    const exists = state.categories.some((c) => c.id === category.id);
    return {
      ...state,
      categories: exists
        ? state.categories.map((c) => (c.id === category.id ? category : c))
        : [...state.categories, category],
    };
  });
}

export function deleteCategory(id: string) {
  updateAdminState((state) => ({
    ...state,
    categories: state.categories.filter((c) => c.id !== id),
  }));
}

export function saveBanner(banner: AdminBanner) {
  updateAdminState((state) => {
    const exists = state.banners.some((b) => b.id === banner.id);
    return {
      ...state,
      banners: exists
        ? state.banners.map((b) => (b.id === banner.id ? banner : b))
        : [...state.banners, banner],
    };
  });
}

export function deleteBanner(id: string) {
  updateAdminState((state) => ({
    ...state,
    banners: state.banners.filter((b) => b.id !== id),
  }));
}

export function saveSettings(settings: AdminSettings) {
  updateAdminState((state) => ({ ...state, settings }));
}
