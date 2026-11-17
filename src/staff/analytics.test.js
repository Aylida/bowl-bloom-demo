import test from "node:test";
import assert from "node:assert/strict";
import { dailySales, dashboardHours, hourlyCounts, popularProducts, knownAmount, ordersInRange, percentageChange, periodRange, popularIngredients, preparationStats, salesMetrics } from "./analytics.js";
import { makeBowl } from "./orderData.js";
const order = (patch = {}) => ({ id: 1, status: "delivered", table: 1, createdAt: "2026-11-17T10:00:00+03:00", items: [{ type: "drink", quantity: 2, unitPrice: 100 }], ...patch });
test("sales include delivered prices and quantities, excluding cancelled/pending and missing prices", () => {
  const data = [order(), order({ status: "new" }), order({ status: "cancelled" }), order({ items: [{ quantity: 1 }] })];
  assert.deepEqual(salesMetrics(data), { revenue: 200, total: 4, average: 200, units: 3, unpriced: 1, pricedCount: 1 });
  assert.equal(knownAmount(order({ items: [{ quantity: 1, unitPrice: null }] })), null);
  assert.equal(salesMetrics([]).average, null);
  assert.equal(salesMetrics([order({ items: [{ quantity: 1 }] })]).revenue, null);
});
test("ingredient ranking counts each ingredient once per order, regardless of repeats and bowl quantity", () => {
  const bowl = makeBowl(0, 3);
  const result = popularIngredients([order({ items: [bowl, bowl] }), order({ items: [makeBowl(1)] }), order({ status: "cancelled", items: [bowl] })]);
  assert.equal(result.length, 5);
  assert.equal(result.find(i => i.id === "greek-yogurt").count, 2);
  assert.equal(result.find(i => i.id === "honey-mustard").count, 2);
  assert.ok(result.every(i => i.count <= 2));
});
test("preparation requires both recorded transitions and rejects reversed timestamps", () => {
  const history = [{ status: "preparing", at: "2026-11-17T10:00:00Z" }, { status: "ready", at: "2026-11-17T10:12:00Z" }];
  assert.deepEqual(preparationStats([order(), order({ statusHistory: history }), order({ statusHistory: history.slice(1) })]), { average: 12, count: 1 });
  assert.equal(preparationStats([order({ statusHistory: [{ ...history[0], at: "2026-11-17T10:20:00Z" }, history[1]] })]).average, null);
  assert.equal(preparationStats([order({ status: "cancelled", statusHistory: history })]).average, null);
});
test("inclusive ranges and previous periods have equal lengths across month boundaries", () => {
  assert.deepEqual(periodRange("week", null, null, "2026-03-02"), { start: "2026-02-24", end: "2026-03-02", days: 7, previousStart: "2026-02-17", previousEnd: "2026-02-23" });
  assert.equal(periodRange("custom", "2026-11-20", "2026-11-17"), null);
  assert.equal(periodRange("custom", "2020-01-01", "2026-11-17"), null);
});
test("date grouping follows Istanbul midnight and daily totals reconcile", () => {
  const orders = [order({ createdAt: "2026-11-16T22:00:00Z" }), order({ createdAt: "2026-11-16T20:59:59Z" })];
  const range = periodRange("custom", "2026-11-16", "2026-11-17");
  assert.equal(ordersInRange(orders, "2026-11-17", "2026-11-17").length, 1);
  assert.equal(hourlyCounts(orders)[1].value, 1);
  assert.equal(hourlyCounts(orders)[23].value, 1);
  assert.deepEqual(dailySales(orders, range).map(point => point.value), [200, 200]);
});
test("comparison does not invent a percentage from a zero or unknown baseline", () => {
  assert.equal(percentageChange(20, 10), 100);
  assert.equal(percentageChange(5, 10), -50);
  assert.equal(percentageChange(10, 0), null);
  assert.equal(percentageChange(null, 10), null);
  assert.equal(percentageChange(0, 0), 0);
});

test("category ranking returns four products, counts drink quantities and preserves tie order", () => {
  const drink = { id: "ice-latte", type: "drink", name: "Ice Latte", quantity: 3, unitPrice: 204 };
  const records = [order({ id: 1, items: [makeBowl(0, 4), drink, { ...drink, quantity: 2 }] }), order({ id: 2, items: [makeBowl(1), { ...drink, quantity: 1 }] })];
  assert.equal(popularProducts(records).length, 4);
  assert.equal(popularProducts(records, "drinks")[0].count, 6);
  assert.equal(popularProducts(records, "drinks")[0].orderCount, 2);
  assert.ok(popularProducts(records, "protein").every(item => item.category === "protein" && item.count === 1));
  assert.deepEqual(popularProducts(records, "mezes").map(i => i.id), popularProducts([...records].reverse(), "mezes").map(i => i.id));
  assert.deepEqual(popularProducts([order({ items: [makeBowl()] })], "drinks"), []);
});
test("dashboard hour window preserves counts and zero hours between orders", () => {
  const records = [order({ createdAt: "2026-11-17T11:00:00+03:00" }), order({ createdAt: "2026-11-17T14:00:00+03:00" })];
  const hours = dashboardHours(records);
  assert.equal(hours.reduce((sum, item) => sum + item.value, 0), 2);
  assert.equal(hours.find(item => item.label === "13:00").value, 0);
  assert.ok(hours.length >= 6 && hours.length < 24);
  assert.deepEqual(dashboardHours([]), []);
});
