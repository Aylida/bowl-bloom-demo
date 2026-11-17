import { useMemo, useSyncExternalStore } from "react";
import { bowlBases, bowlProteins, bowlToppings, bowlSauces, bowlMezes, bowlGarnishes } from "../data/bowlIngredients";
import { drinkGroups } from "../data/menu";
export const categories = [
  { id: "base", label: "Tabanlar", singular: "Taban", section: "baz", items: bowlBases },
  { id: "protein", label: "Proteinler", singular: "Protein", section: "protein", items: bowlProteins },
  { id: "extras", label: "Toppingler", singular: "Topping", section: "extra", items: bowlToppings },
  { id: "sauces", label: "Soslar", singular: "Sos", section: "sos", items: bowlSauces },
  { id: "mezes", label: "Mezeler", singular: "Meze", section: "meze", items: bowlMezes },
  { id: "garnish", label: "Garnitürler", singular: "Garnitür", section: "garnitur", items: bowlGarnishes },
  { id: "drinks", label: "İçecekler", singular: "İçecek", items: drinkGroups.flatMap(g => g.items) },
];
export const drinkImages = { americano: "americano", latte: "cafe-latte", "matcha-latte": "matcha-latte", "turk-kahvesi": "turk-kahvesi", "ice-latte": "ice-latte", "ice-matcha": "ice-matcha-latte" };
export const stockStates = ["Yeterli", "Orta", "Sınırlı", "Tükendi"];
export const STORAGE_KEY = "bowl-bloom-inventory-v1";
const listeners = new Set();
let snapshot = { overrides: {}, custom: [] };
let storageError = "";
function validProduct(item) { return item && typeof item.id === "string" && typeof item.name === "string" && Number.isFinite(item.price) && categories.some(c => c.id === item.category); }
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (data && typeof data.overrides === "object" && data.overrides && Array.isArray(data.custom)) snapshot = { overrides: data.overrides, custom: data.custom.filter(validProduct) };
  } catch { storageError = "Tarayıcı kaydı okunamadı. Değişiklikler bu oturumda uygulanır."; }
}
if (typeof window !== "undefined") {
  read();
  window.addEventListener("storage", event => { if (event.key === STORAGE_KEY || event.key === null) { snapshot = { overrides: {}, custom: [] }; read(); listeners.forEach(fn => fn()); } });
}
const subscribe = listener => { listeners.add(listener); return () => listeners.delete(listener); };
export const available = item => item && item.active !== false && item.stock !== "Tükendi";
export function getCatalog(state = snapshot) {
  return categories.flatMap(category => [...category.items.map(item => ({ ...item, category: category.id })), ...state.custom.filter(item => item.category === category.id)].map(item => {
    const patch = state.overrides[item.id] || {};
    return { ...item, ...patch, label: patch.name || item.label, id: item.id, category: item.category, active: typeof patch.active === "boolean" ? patch.active : true, stock: stockStates.includes(patch.stock) ? patch.stock : "Yeterli", thumb: patch.thumb ?? item.thumb ?? (drinkImages[item.id] ? `/assets/drinks/${drinkImages[item.id]}.png` : item.photo?.pan), photo: item.photo ? { ...item.photo, ...(patch.thumb ? { pan: patch.thumb, ...(item.id.startsWith("custom-") ? { plate: patch.thumb } : {}) } : {}) } : undefined };
  }));
}
// Yerel demo adaptörü. Backend bağlantısı bu okuma/yazma sınırına eklenebilir.
function persist(next) {
  snapshot = next;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); storageError = ""; }
  catch { storageError = "Değişiklik uygulandı ancak tarayıcıya kaydedilemedi. Sayfa yenilenince kaybolabilir."; }
  listeners.forEach(fn => fn());
}
export function updateProduct(id, patch) { persist({ ...snapshot, overrides: { ...snapshot.overrides, [id]: { ...snapshot.overrides[id], ...patch } } }); }
export function addProduct(product) {
  const id = `custom-${crypto.randomUUID()}`;
  const pour = product.category === "sauces" ? { main: "#D6AE68", light: "#E2D8AD", shadow: "#786A48", thickness: 0.5, seed: 2.1 } : undefined;
  const photo = product.category === "drinks" ? undefined : { pan: product.thumb, plate: product.thumb };
  persist({ ...snapshot, custom: [...snapshot.custom, { ...product, id, photo, pour }], overrides: { ...snapshot.overrides, [id]: { active: product.active, stock: product.stock } } });
}
export function useInventory() {
  const state = useSyncExternalStore(subscribe, () => snapshot);
  const products = useMemo(() => getCatalog(state), [state]);
  return { products, error: storageError };
}
export function applyInventoryToMenu(menu, products) {
  const byId = new Map(products.map(item => [item.id, item]));
  const row = product => ({ id: product.id, name: product.name, price: ["mezes", "garnish", "sauces"].includes(product.category) ? null : product.price, thumb: product.thumb, soldOut: !available(product) });
  return menu.map(group => ({ ...group, sections: group.sections.map(section => {
    const category = categories.find(c => c.section === section.id);
    const items = section.items.map(item => { const product = byId.get(item.id); return product ? { ...item, ...row(product), thumb: item.thumb ? product.thumb : undefined } : item; });
    const custom = products.filter(p => p.id.startsWith("custom-") && (category ? p.category === category.id : section.id === "soguk-icecek" && p.category === "drinks"));
    return { ...section, items: [...items, ...custom.map(row)] };
  }) }));
}
