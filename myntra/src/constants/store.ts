import { useSyncExternalStore } from "react";
import { apiFetch } from "../../utils/api";
import { getAuthToken } from "../../utils/storage";

export interface StoreProduct {
  id: number;
  name: string;
  brand: string;
  price: number;
  discount: string;
  image: string;
}

export interface BagItem extends StoreProduct {
  size: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  date: string;
  status: "Confirmed" | "In Transit" | "Delivered" | "Cancelled";
  items: BagItem[];
  totalAmount: number;
  shippingAddress: string;
  paymentMethod: string;
}

let wishlistState: StoreProduct[] = [];
let bagState: BagItem[] = [];
let ordersState: OrderRecord[] = [];
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function parsePrice(price: number | string): number {
  if (typeof price === "number") return price;
  return Number(String(price).replace(/[^0-9.]/g, "")) || 0;
}

async function syncIfAuthenticated(fn: () => Promise<void>) {
  try {
    const token = await getAuthToken();
    if (!token) return;
    await fn();
  } catch {
    // keep optimistic local state if offline
  }
}

export async function hydrateStoreFromBackend(): Promise<void> {
  await syncIfAuthenticated(async () => {
    const [bagRes, wishRes, ordersRes] = await Promise.all([
      apiFetch("/api/bag"),
      apiFetch("/api/wishlist"),
      apiFetch("/api/orders"),
    ]);

    if (bagRes.ok) {
      const bagItems = (await bagRes.json()) as {
        productId: number;
        name: string;
        brand: string;
        price: number;
        discount?: string;
        image: string;
        size: string;
        quantity: number;
      }[];
      bagState = bagItems.map((b) => ({
        id: b.productId,
        name: b.name,
        brand: b.brand,
        price: b.price,
        discount: b.discount || "",
        image: b.image,
        size: b.size,
        quantity: b.quantity,
      }));
    }

    if (wishRes.ok) {
      const wishItems = (await wishRes.json()) as {
        productId: number;
        name: string;
        brand: string;
        price: number;
        discount?: string;
        image: string;
      }[];
      wishlistState = wishItems.map((w) => ({
        id: w.productId,
        name: w.name,
        brand: w.brand,
        price: w.price,
        discount: w.discount || "",
        image: w.image,
      }));
    }

    if (ordersRes.ok) {
      const remoteOrders = (await ordersRes.json()) as {
        orderId: string;
        createdAt?: string;
        status: "Confirmed" | "In Transit" | "Delivered";
        items: {
          productId: number;
          name: string;
          brand: string;
          price: number;
          discount?: string;
          image: string;
          size: string;
          quantity: number;
        }[];
        totalAmount: number;
        shippingAddress: string;
        paymentMethod: string;
      }[];
      ordersState = remoteOrders.map((o) => ({
        id: o.orderId,
        date: o.createdAt
          ? new Date(o.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
        status: o.status,
        items: o.items.map((i) => ({
          id: i.productId,
          name: i.name,
          brand: i.brand,
          price: i.price,
          discount: i.discount || "",
          image: i.image,
          size: i.size,
          quantity: i.quantity,
        })),
        totalAmount: o.totalAmount,
        shippingAddress: o.shippingAddress,
        paymentMethod: o.paymentMethod,
      }));
    }

    emitChange();
  });
}

export function useWishlistItems(): StoreProduct[] {
  return useSyncExternalStore(
    subscribe,
    () => wishlistState,
    () => wishlistState,
  );
}

export function useBagItems(): BagItem[] {
  return useSyncExternalStore(
    subscribe,
    () => bagState,
    () => bagState,
  );
}

export function useOrders(): OrderRecord[] {
  return useSyncExternalStore(
    subscribe,
    () => ordersState,
    () => ordersState,
  );
}

export function addToBag(
  product: Omit<StoreProduct, "price"> & { price: number | string },
  size = "M",
) {
  const numericPrice = parsePrice(product.price);
  const existing = bagState.find(
    (item) => item.id === product.id && item.size === size,
  );
  if (existing) {
    bagState = bagState.map((item) =>
      item.id === product.id && item.size === size
        ? { ...item, quantity: item.quantity + 1 }
        : item,
    );
  } else {
    bagState = [
      ...bagState,
      {
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: numericPrice,
        discount: product.discount,
        image: product.image,
        size,
        quantity: 1,
      },
    ];
  }
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch("/api/bag", {
      method: "POST",
      body: JSON.stringify({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: numericPrice,
        discount: product.discount,
        image: product.image,
        size,
      }),
    });
  });
}

export function moveWishlistToBag(id: number, size = "M") {
  const target = wishlistState.find((item) => item.id === id);
  if (!target) return;
  addToBag(target, size);
  wishlistState = wishlistState.filter((item) => item.id !== id);
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch(`/api/wishlist/${id}`, { method: "DELETE" });
  });
}

export function removeFromWishlist(id: number) {
  wishlistState = wishlistState.filter((item) => item.id !== id);
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch(`/api/wishlist/${id}`, { method: "DELETE" });
  });
}

export function toggleWishlist(
  product: Omit<StoreProduct, "price"> & { price: number | string },
) {
  const numericPrice = parsePrice(product.price);
  const exists = wishlistState.some((item) => item.id === product.id);
  if (exists) {
    wishlistState = wishlistState.filter((item) => item.id !== product.id);
  } else {
    wishlistState = [
      ...wishlistState,
      {
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: numericPrice,
        discount: product.discount,
        image: product.image,
      },
    ];
  }
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch("/api/wishlist/toggle", {
      method: "POST",
      body: JSON.stringify({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: numericPrice,
        discount: product.discount,
        image: product.image,
      }),
    });
  });
}

export function updateBagQuantity(id: number, size: string, delta: number) {
  bagState = bagState
    .map((item) =>
      item.id === id && item.size === size
        ? { ...item, quantity: item.quantity + delta }
        : item,
    )
    .filter((item) => item.quantity > 0);
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch("/api/bag", {
      method: "PUT",
      body: JSON.stringify({ productId: id, size, delta }),
    });
  });
}

export function removeFromBag(id: number, size: string) {
  bagState = bagState.filter((item) => !(item.id === id && item.size === size));
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch(`/api/bag/${id}?size=${encodeURIComponent(size)}`, {
      method: "DELETE",
    });
  });
}

export function clearBag() {
  bagState = [];
  emitChange();
}

export function clearStoreOnLogout() {
  wishlistState = [];
  bagState = [];
  ordersState = [];
  emitChange();
}

export function placeOrder(params: {
  shippingAddress: string;
  paymentMethod: string;
}): OrderRecord {
  const orderItems = [...bagState];
  const totalAmount = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const newOrder: OrderRecord = {
    id: `MYN-${Math.floor(10000 + Math.random() * 90000)}`,
    date: new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    status: "Confirmed",
    items: orderItems,
    totalAmount,
    shippingAddress: params.shippingAddress,
    paymentMethod: params.paymentMethod,
  };
  ordersState = [newOrder, ...ordersState];
  bagState = [];
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        items: orderItems.map((i) => ({
          productId: i.id,
          name: i.name,
          brand: i.brand,
          price: i.price,
          discount: i.discount,
          image: i.image,
          size: i.size,
          quantity: i.quantity,
        })),
        totalAmount,
        shippingAddress: params.shippingAddress,
        paymentMethod: params.paymentMethod,
      }),
    });
  });

  return newOrder;
}

export function cancelOrder(orderId: string) {
  ordersState = ordersState.map((o) =>
    o.id === orderId && o.status === "Confirmed"
      ? { ...o, status: "Cancelled" }
      : o,
  );
  emitChange();

  syncIfAuthenticated(async () => {
    await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: "PATCH",
    });
  });
}
