import { dayKey, shiftDay } from "./orderDates.js";
import { bowlBases, bowlProteins, bowlMezes, bowlToppings, bowlSauces, bowlGarnishes } from "../data/bowlIngredients.js";

export const statuses = [
  { id: "new", label: "Yeni", action: "Hazırlamaya Başla" },
  { id: "preparing", label: "Hazırlanıyor", action: "Hazır Olarak İşaretle" },
  { id: "ready", label: "Hazır", action: "Teslim Edildi Olarak İşaretle" },
  { id: "delivered", label: "Teslim Edildi" },
];
export function resolveBowl(selection) {
  const one = (list, id) => list.find(item => item.id === id) || null;
  const many = (list, ids = []) => ids.map(id => one(list, id)).filter(Boolean);
  return { base: one(bowlBases, selection.base), protein: one(bowlProteins, selection.protein), mezes: many(bowlMezes, selection.mezes), extras: many(bowlToppings, selection.extras), sauces: many(bowlSauces, selection.sauces), garnish: many(bowlGarnishes, selection.garnish) };
}
export function bowlUnitPrice(selection) {
  const bowl = resolveBowl(selection);
  return (bowl.base?.price || 0) + (bowl.protein?.price || 0) + bowl.extras.reduce((sum, item) => sum + item.price, 0);
}
const selections = [
  { base: "quinoa", protein: "chicken", mezes: ["avocado-dressing", "greek-yogurt", "honey-mustard"], extras: ["avocado", "broccoli", "zucchini"], sauces: ["tahini", "lemon-herb"], garnish: ["sesame-seeds"] },
  { base: "rice", protein: "salmon", mezes: ["greek-yogurt", "truffle-mayo", "honey-mustard"], extras: ["cherry-tomato", "radish", "baby-corn"], sauces: ["teriyaki"], garnish: ["black-sesame", "chia"] },
  { base: "mixed-greens", protein: "falafel", mezes: ["avocado-dressing", "greek-yogurt", "truffle-mayo"], extras: ["broccoli", "avocado"], sauces: ["lemon-herb"], garnish: ["sunflower"] },
];
export const makeBowl = (variant = 0, quantity = 1) => ({ type: "bowl", name: ["Özel Bowl", "Somon Bowl", "Fresh & Green"][variant % 3], selectionType: variant % 3 === 0 ? "custom" : "preset", selection: selections[variant % 3], quantity });
const latte = { type: "drink", name: "Ice Latte", quantity: 1, unitPrice: 204, image: "/assets/drinks/ice-latte.png" };
const demoOrders = [
  { id: 1024, time: "14:28", table: 5, status: "new", period: "today", items: [makeBowl()], note: "Sos ayrı olsun." },
  { id: 1025, time: "14:31", table: 8, status: "new", period: "today", items: [makeBowl(1, 2)], note: "Acı sos olmasın." },
  { id: 1026, time: "14:33", table: 3, status: "new", period: "today", items: [latte, makeBowl(2)], note: "" },
  { id: 1022, time: "14:20", table: 2, status: "preparing", period: "today", items: [makeBowl(1)], note: "" },
  { id: 1023, time: "14:24", table: 6, status: "preparing", period: "today", items: [makeBowl(2), latte], note: "İçecek az buzlu olsun." },
  { id: 1021, time: "14:16", table: 4, status: "ready", period: "today", items: [makeBowl()], note: "" },
  ...Array.from({ length: 12 }, (_, i) => ({ id: 1001 + i, time: `${11 + Math.floor(i / 6)}:${String(i * 5 % 60).padStart(2, "0")}`, table: i % 8 + 1, status: "delivered", period: "today", items: [makeBowl(i)], note: "" })),
  { id: 990, time: "15:12", table: 2, status: "delivered", period: "yesterday", items: [makeBowl(1)], note: "" },
];
export const itemPrice = item => Number.isFinite(item.unitPrice) ? item.unitPrice : item.type === "bowl" ? bowlUnitPrice(item.selection) : null;
export const orderTotal = order => order.items.reduce((sum, item) => sum + itemPrice(item) * item.quantity, 0);

// Ürün adı seçim kaynağından gelir; malzemelerden ürün adı tahmin edilmez.
export const productName = item => item.type === "bowl" && item.selectionType !== "preset" ? "Özel Bowl" : item.name;

// Örnek kayıtların tarih ve satış anındaki fiyat bilgisi; geçmiş geçiş süreleri bilinmiyor.
export const initialOrders = demoOrders.map(order => ({
  ...order,
  createdAt: new Date(`${shiftDay(dayKey(), order.period === "yesterday" ? -1 : 0)}T${order.time}:00+03:00`).toISOString(),
  statusHistory: [],
  items: order.items.map(item => ({ ...item, unitPrice: itemPrice(item) })),
}));
