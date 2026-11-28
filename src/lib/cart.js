// SEPET: tarayıcıda saklanır (telefonda sayfa yenilense de kaybolmaz).
// Bowl oluşturucu sepeti değiştirir; üst şeritteki sepet simgesi sayıyı buradan okur.
import { useEffect, useState } from "react";
import { appHref } from "./base";

const CART_KEY = "bowlbloom-cart";
const CHANGE = "bowlbloom-cart-change";
const OPEN = "bowlbloom-open-cart";

export const loadCart = () => {
  try {
    const v = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export const saveCart = (cart) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    /* depolama kapalıysa sepet yalnızca bu sayfada kalır */
  }
  window.dispatchEvent(new CustomEvent(CHANGE, { detail: cart.length }));
};

/** Sepetteki bowl sayısı; sepet değişince güncellenir. */
export function useCartCount() {
  const [count, setCount] = useState(() => loadCart().length);
  useEffect(() => {
    const onChange = (e) => setCount(e.detail);
    window.addEventListener(CHANGE, onChange);
    return () => window.removeEventListener(CHANGE, onChange);
  }, []);
  return count;
}

/** Sepeti aç: bowl sayfasındaysa pencereyi açar, değilse bowl sayfasına sepet açık gider. */
export function openCart() {
  if (window.location.pathname.replace(/\/+$/, "") === appHref("/bowl")) {
    window.dispatchEvent(new Event(OPEN));
  } else {
    window.location.href = appHref("/bowl#sepet");
  }
}

/** Bowl oluşturucu: üst şeritten "sepeti aç" isteği gelince çağrılır. */
export function useOpenCartRequest(handler) {
  useEffect(() => {
    if (window.location.hash === "#sepet") handler();
    window.addEventListener(OPEN, handler);
    return () => window.removeEventListener(OPEN, handler);
  }, [handler]);
}
