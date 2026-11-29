import { bakeryPresets, resolveBakeryPreset } from "./bakeryPresets";
import { boxById, calculateTotal, extraById, GIFT_NOTE_PRICE, productById } from "./products";

test("every preset resolves and fits its box", () => {
  for (const recipe of bakeryPresets) {
    const result = resolveBakeryPreset(recipe.id);
    expect(result.issues).toBeUndefined();
    expect(result.ok).toBe(true);
    expect(result.preset.items.length).toBeLessThanOrEqual(boxById[result.preset.boxId].capacity);
  }
});

test("unknown preset fails without a partial box", () => {
  expect(resolveBakeryPreset("yok")).toEqual({ ok: false, issues: ["Hazır kutu bulunamadı."] });
});

test("missing product fails the whole preset", () => {
  const inventory = { ...productById };
  delete inventory.kruvasan;
  const result = resolveBakeryPreset("kahvalti", inventory);
  expect(result.ok).toBe(false);
  expect(result.issues).toContain("kruvasan ürün listesinde yok.");
});

test("total adds box, items and a non-empty note", () => {
  const base = boxById.kucuk.price + productById.kruvasan.price * 2;
  expect(calculateTotal({ boxId: "kucuk", items: ["kruvasan", "kruvasan"], note: "" })).toBe(base);
  expect(calculateTotal({ boxId: "kucuk", items: ["kruvasan", "kruvasan"], note: "  " })).toBe(base);
  expect(calculateTotal({ boxId: "kucuk", items: ["kruvasan", "kruvasan"], note: "İyi ki doğdun" })).toBe(base + GIFT_NOTE_PRICE);
  expect(calculateTotal({ boxId: null, items: [], note: "" })).toBe(0);
});

test("extras are added to the total", () => {
  const base = boxById.kucuk.price + productById.donut.price;
  expect(calculateTotal({ boxId: "kucuk", items: ["donut"], extras: ["cikolata", "fistik"], note: "" }))
    .toBe(base + extraById.cikolata.price + extraById.fistik.price);
});
