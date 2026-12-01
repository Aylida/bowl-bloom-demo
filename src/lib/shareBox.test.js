import { products } from "../data/products";
import { decodeBox, encodeBox } from "./shareBox";

const entries = [
  { slot: 1, productId: "muffin", sauces: ["cikolata"] },
  { slot: 0, productId: "kruvasan" },
  { slot: 2, productId: "donut", sauces: ["fistik", "krem-peynir"] },
];

test("kutu koda çevrilir ve aynen geri okunur", () => {
  const code = encodeBox({ boxId: "orta", ribbonId: "pudra", entries });
  expect(code).toBe("orta.pudra.kruvasan,muffin:cikolata,donut:fistik:krem-peynir");
  expect(decodeBox(code)).toEqual({
    boxId: "orta", ribbonId: "pudra", missing: false,
    entries: [{ productId: "kruvasan", sauces: [] }, { productId: "muffin", sauces: ["cikolata"] }, { productId: "donut", sauces: ["fistik", "krem-peynir"] }],
  });
});

test("bilinmeyen kutu geçersiz; bilinmeyen ürün, sos ve kurdele atlanır", () => {
  expect(decodeBox("dev.bordo.kruvasan")).toBeNull();
  const box = decodeBox("kucuk.mor.kruvasan:bal,pizza,donut");
  expect(box.ribbonId).toBe("bordo");
  expect(box.entries.map((e) => e.productId)).toEqual(["kruvasan", "donut"]);
  expect(box.missing).toBe(true);
});

test("tükenen ürün ve kutuya sığmayanlar atlanır", () => {
  const cupcake = products.find((p) => p.id === "cupcake");
  cupcake.available = false;
  const box = decodeBox("kucuk.bordo.cupcake,donut,donut,donut,donut,donut");
  cupcake.available = true;
  expect(box.entries).toHaveLength(4);
  expect(box.entries.every((e) => e.productId === "donut")).toBe(true);
  expect(box.missing).toBe(true);
});
