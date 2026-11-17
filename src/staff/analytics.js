import { resolveBowl } from "./orderData.js";
import { dayKey, shiftDay, TIME_ZONE, orderDay } from "./orderDates.js";
export const formatMoney = value => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 }).format(value);
export const statusLabels = { new: "Yeni", preparing: "Hazırlanıyor", ready: "Hazır", delivered: "Tamamlanan", cancelled: "İptal Edilen" };
export function periodRange(period, customStart, customEnd, today = dayKey()) {
  const start = period === "custom" ? customStart : shiftDay(today, period === "week" ? -6 : period === "month" ? -29 : 0);
  const end = period === "custom" ? customEnd : today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start || "") || !/^\d{4}-\d{2}-\d{2}$/.test(end || "") || start > end) return null;
  const days = Math.round((Date.parse(`${end}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) / 86400000) + 1;
  if (!Number.isFinite(days) || days < 1 || days > 366) return null;
  return { start, end, days, previousStart: shiftDay(start, -days), previousEnd: shiftDay(start, -1) };
}
export const ordersInRange = (orders, start, end) => orders.filter(order => { const day = orderDay(order); return day && day >= start && day <= end; });
export function knownAmount(order) {
  if (!order.items?.length) return null;
  if (order.items.some(item => !Number.isFinite(item.unitPrice) || item.unitPrice < 0 || !Number.isFinite(item.quantity) || item.quantity <= 0)) return null;
  return order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}
export function salesMetrics(orders) {
  // Ciro yalnızca teslim edilmiş, fiyatı kayıtlı siparişlerden hesaplanır.
  const completed = orders.filter(order => order.status === "delivered");
  const priced = completed.filter(order => knownAmount(order) !== null);
  const revenue = priced.reduce((sum, order) => sum + knownAmount(order), 0);
  return { revenue: completed.length > 0 && priced.length === 0 ? null : revenue, total: orders.length, average: priced.length ? revenue / priced.length : null,
    units: completed.reduce((sum, order) => sum + order.items.reduce((count, item) => count + (Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0), 0), 0),
    unpriced: completed.length - priced.length, pricedCount: priced.length };
}
export function percentageChange(current, previous) {
  if (current == null || previous == null) return null;
  if (previous === 0) return current === 0 ? 0 : null;
  return (current - previous) / previous * 100;
}
export function hourlyCounts(orders) {
  const counts = Array(24).fill(0);
  for (const order of orders) if (order.createdAt) {
    const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", hourCycle: "h23" }).format(new Date(order.createdAt)));
    counts[hour]++;
  }
  return counts.map((value, hour) => ({ label: `${String(hour).padStart(2, "0")}:00`, value }));
}
export function popularProducts(orders, category = "all", limit = 4, includeDrinks = true) {
  const counts = new Map();
  const add = (item, group, amount, orderId) => {
    const key = `${group}:${item.id || item.name}`;
    const previous = counts.get(key);
    const orderIds = previous?.orderIds || new Set();
    orderIds.add(orderId);
    counts.set(key, { ...item, category: group, count: (previous?.count || 0) + amount, orderCount: orderIds.size, orderIds });
  };
  orders.filter(order => order.status !== "cancelled").forEach((order, index) => {
    const seen = new Set();
    const orderId = order.id ?? index;
    for (const item of order.items) {
      if (item.type === "drink" && includeDrinks && (category === "all" || category === "drinks")) {
        if (Number.isFinite(item.quantity) && item.quantity > 0) add(item, "drinks", item.quantity, orderId);
      }
      if (item.type !== "bowl") continue;
      const bowl = resolveBowl(item.selection);
      const groups = { base: [bowl.base], protein: [bowl.protein], mezes: bowl.mezes, extras: bowl.extras, sauces: bowl.sauces, garnish: bowl.garnish };
      Object.entries(groups).forEach(([group, ingredients]) => {
        if (category !== "all" && category !== group) return;
        ingredients.filter(Boolean).forEach(ingredient => {
          const key = `${group}:${ingredient.id}`;
          if (seen.has(key)) return;
          seen.add(key);
          add(ingredient, group, 1, orderId);
        });
      });
    }
  });
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "tr") || (a.id || a.name).localeCompare(b.id || b.name) || a.category.localeCompare(b.category)).slice(0, limit);
}
export const popularIngredients = orders => popularProducts(orders, "all", 5, false);

// Boş gece saatleri yerine sipariş alınan saatlerin çevresini göster; aradaki sıfırlar korunur.
export function dashboardHours(orders) {
  const hours = hourlyCounts(orders);
  const first = hours.findIndex(hour => hour.value > 0);
  if (first === -1) return [];
  const last = hours.findLastIndex(hour => hour.value > 0);
  let start = Math.max(0, first - 1), end = Math.min(23, last + 1);
  while (end - start < 5) {
    if (end < 23) end++;
    else start--;
  }
  return hours.slice(start, end + 1);
}
export function preparationStats(orders) {
  const durations = [];
  for (const order of orders.filter(order => order.status !== "cancelled")) {
    let started = null;
    for (const event of order.statusHistory || []) {
      const at = Date.parse(event.at);
      if (!Number.isFinite(at)) continue;
      if (event.status === "preparing") started = at;
      if (event.status === "ready" && started !== null && at >= started) { durations.push((at - started) / 60000); break; }
    }
  }
  return { average: durations.length ? durations.reduce((sum, n) => sum + n, 0) / durations.length : null, count: durations.length };
}
export function dailySales(orders, range) {
  return Array.from({ length: range.days }, (_, i) => {
    const day = shiftDay(range.start, i);
    return { label: day, value: salesMetrics(orders.filter(order => orderDay(order) === day)).revenue };
  });
}
