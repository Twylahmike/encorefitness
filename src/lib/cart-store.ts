import { useSyncExternalStore } from "react";

export type CartItem = { id: string; name: string; price: number; qty: number };

const KEY = "encore.cart.v1";

let listeners = new Set<() => void>();
let cart: CartItem[] = load();

function load(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}
function persist() {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(cart));
}
function emit() {
  persist();
  listeners.forEach((l) => l());
}

export function addToCart(item: Omit<CartItem, "qty">) {
  const existing = cart.find((c) => c.id === item.id);
  if (existing) existing.qty += 1;
  else cart = [...cart, { ...item, qty: 1 }];
  emit();
}
export function setQty(id: string, qty: number) {
  cart = cart
    .map((c) => (c.id === id ? { ...c, qty } : c))
    .filter((c) => c.qty > 0);
  emit();
}
export function removeFromCart(id: string) {
  cart = cart.filter((c) => c.id !== id);
  emit();
}
export function clearCart() {
  cart = [];
  emit();
}
export function getCart() {
  return cart;
}
export function cartTotal(items: CartItem[] = cart) {
  return items.reduce((s, i) => s + i.price * i.qty, 0);
}
export function cartCount(items: CartItem[] = cart) {
  return items.reduce((s, i) => s + i.qty, 0);
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => cart,
    () => [],
  );
}
