import { boxById, calculateTotal, extraById, productById, ribbons } from "../data/products";

// Bir kutu kısa, okunabilir bir koda çevrilir ve ?kutu= ile paylaşılır:
//   orta.adacayi.kruvasan,kruvasan,muffin:cikolata:fistik
//   kutu boyu . kurdele . ürünler (virgülle; ürünün sosları iki noktayla)
// Not kartı kişisel olduğu için paylaşılmaz. Kimlikler yalnızca küçük harf ve tireden oluşur.

export function encodeBox({ boxId, ribbonId, entries }) {
  const items = [...entries]
    .sort((a, b) => a.slot - b.slot)
    .map((entry) => [entry.productId, ...(entry.sauces || [])].join(":"));
  return [boxId, ribbonId, items.join(",")].join(".");
}

// Geçersiz kod null döner. Bugün satışta olmayan ürün ve soslar atlanır (missing: atlanan var mı).
export function decodeBox(code) {
  if (typeof code !== "string" || code.length > 2000) return null;
  const [boxId, ribbonId, list = ""] = code.split(".");
  const box = boxById[boxId];
  if (!box) return null;
  let missing = false;
  const entries = [];
  for (const part of list.split(",").filter(Boolean)) {
    const [productId, ...sauces] = part.split(":");
    const product = productById[productId];
    if (!product || product.available === false) { missing = true; continue; }
    const okSauces = [];
    for (const id of new Set(sauces)) {
      if (extraById[id] && extraById[id].available !== false) okSauces.push(id);
      else missing = true;
    }
    if (entries.length >= box.capacity) { missing = true; break; }
    entries.push({ productId, sauces: okSauces });
  }
  return {
    boxId,
    ribbonId: ribbons.some((item) => item.id === ribbonId) ? ribbonId : ribbons[0].id,
    entries,
    missing,
  };
}

export function shareUrl(state) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("kutu", encodeBox(state));
  return url.toString();
}

// Son kapatılan kutu bu cihazda saklanır; açılışta "Geçen kutunu tekrar hazırla" olarak önerilir.
const LAST_KEY = "bk-last-box";
export function saveLastBox(state) {
  try { window.localStorage?.setItem(LAST_KEY, JSON.stringify({ code: encodeBox(state), at: Date.now() })); } catch { /* gizli sekme vb. */ }
}
export function loadLastBox() {
  try {
    const saved = JSON.parse(window.localStorage?.getItem(LAST_KEY) || "null");
    const box = saved && decodeBox(saved.code);
    if (!box || !box.entries.length) return null;
    const items = box.entries.map((entry) => entry.productId);
    const sauces = box.entries.flatMap((entry) => entry.sauces);
    return { ...box, total: calculateTotal({ boxId: box.boxId, items, extras: sauces }) };
  } catch {
    return null;
  }
}
