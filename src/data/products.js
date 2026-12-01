import geometry from "./boxGeometry.json";

// Kutu boyutları, ürünler, ekstralar ve fiyatlar burada durur.
// Görseller kaynak/ klasöründeki ham dosyalardan `python scripts/prepare_images.py` ile üretilir
// (public/assets/products/<id>.webp ve public/assets/scene/: sahne, kutular, kasa, tabak, sos kapları).
// Bir ürünün görseli yoksa `art` tanımına göre geçici SVG çizimle gösterilir.

// floorCm: kutu zemininin gerçek iç genişliği (cm). Ürünler (SIZE_CM) her kutuda bu ölçüye göre basılır.
export const boxSizes = [
  { id: "kucuk", label: "Küçük Kutu", labelEn: "Small Box", short: "Küçük", shortEn: "Small", capacity: 4, cols: 2, price: 30, floorCm: 20 },
  { id: "orta", label: "Orta Kutu", labelEn: "Medium Box", short: "Orta", shortEn: "Medium", capacity: 6, cols: 3, price: 40, floorCm: 28 },
  { id: "buyuk", label: "Büyük Kutu", labelEn: "Large Box", short: "Büyük", shortEn: "Large", capacity: 20, cols: 5, price: 50, floorCm: 38 },
].map((box) => ({ ...box, rows: Math.ceil(box.capacity / box.cols), tray: `/assets/scene/box-${box.id}-open.webp`, lid: `/assets/scene/box-${box.id}-closed.webp`, ribbon: `/assets/scene/box-${box.id}-ribbon.webp`, geometry: geometry.boxes[box.id] }));

export const scene = geometry.scene;

// Sağdaki sos kapları: kutudaki bir ürünün üstüne sürüklenir, sos yalnızca o ürüne color renginde dökülür. Fiyat ürün başına.
export const extras = [
  { id: "krem-peynir", name: "Krem peynir kreması", nameEn: "Cream cheese frosting", short: "Krem peynir", shortEn: "Cream cheese", price: 20, color: "#fbf5ea", edge: "#e2d6c2", photo: "/assets/scene/sos-krem-peynir.webp", drizzle: "/assets/scene/drizzle-krem-peynir.webp", aspect: geometry.scene["sos-krem-peynir"] },
  { id: "cikolata", name: "Çikolata sosu", nameEn: "Chocolate sauce", short: "Çikolata sosu", shortEn: "Chocolate", price: 20, color: "#4a2414", edge: "#2c140a", photo: "/assets/scene/sos-cikolata.webp", drizzle: "/assets/scene/drizzle-cikolata.webp", aspect: geometry.scene["sos-cikolata"] },
  { id: "fistik", name: "Fıstık kreması", nameEn: "Pistachio cream", short: "Fıstık kreması", shortEn: "Pistachio", price: 25, color: "#cfcb86", edge: "#9e9a55", photo: "/assets/scene/sos-fistik.webp", drizzle: "/assets/scene/drizzle-fistik.webp", aspect: geometry.scene["sos-fistik"] },
];
export const extraById = Object.fromEntries(extras.map((item) => [item.id, item]));

export const ribbons = [
  { id: "bordo", label: "Bordo", labelEn: "Burgundy", color: "#7a1f2b" },
  { id: "pudra", label: "Pudra", labelEn: "Blush", color: "#e6a6a8" },
  { id: "adacayi", label: "Adaçayı", labelEn: "Sage", color: "#8ea183" },
  { id: "altin", label: "Altın", labelEn: "Gold", color: "#c9a14a" },
];

export const GIFT_NOTE_PRICE = 15;
export const GIFT_NOTE_LIMIT = 80;

// base: ürün görselinde ürünün tabanının dikey konumu (0-1); kutuda bu nokta zemine oturur.
// aspect: şeffaf, sıkı kırpılmış görselin en/boy oranı. İkisini de prepare_images.py ölçer.
// sizeCm: ürünün fotoğraftaki genişliğinin gerçek hayattaki yaklaşık karşılığı (cm).
// Kutuda ürünler birbirine bu oranla basılır; cupcake küçük, kruvasan uzun durur.
const SIZE_CM = {
  kruvasan: 13, "tarcinli-rulo": 9, muffin: 8.5, "limonlu-kek": 8, cookie: 9,
  "meyveli-tart": 9, cupcake: 8.2, donut: 9.5, brownie: 7.5,
  babka: 9.5, "cilekli-danish": 9, "san-sebastian": 10, "fistikli-rulo": 10, "kakuleli-dugum": 9.5,
};
// İngilizce ad ve açıklama (QR ile gelen yabancı misafirler için).
const EN = {
  kruvasan: ["Butter Croissant", "Flaky, buttery layers"],
  "tarcinli-rulo": ["Cinnamon Roll", "With cream cheese frosting"],
  muffin: ["Blueberry Muffin", "Packed with blueberries"],
  "limonlu-kek": ["Lemon Cake", "Moist, with lemon glaze"],
  cookie: ["Chocolate Chip Cookie", "Crisp outside, soft inside"],
  "meyveli-tart": ["Fruit Tart", "Strawberries and blueberries"],
  cupcake: ["Strawberry Cupcake", "Vanilla frosting, fresh strawberry"],
  donut: ["Pink Donut", "Strawberry glaze, sprinkles"],
  brownie: ["Walnut Brownie", "Rich chocolate with walnuts"],
  "cilekli-danish": ["Strawberry Danish", "Vanilla cream, fresh strawberry"],
  babka: ["Chocolate Babka", "Braided brioche, dark chocolate"],
  "kakuleli-dugum": ["Cardamom Knot", "Cardamom and pearl sugar"],
  "san-sebastian": ["San Sebastián Cheesecake", "Burnt top, creamy centre"],
  "fistikli-rulo": ["Pistachio Roll", "Pistachio cream, ground pistachio"],
};
const product = (category, id, name, price, art, note) => ({
  id, category, name, price, art, note,
  nameEn: EN[id]?.[0], noteEn: EN[id]?.[1],
  available: true,
  sizeCm: SIZE_CM[id] ?? 9,
  photo: `/assets/products/${id}.webp`,
  // Kutunun içinde ürün tam üstten görünür (ayrı fotoğraf).
  top: `/assets/products/top/${id}.webp`,
  topMask: `/assets/products/top-mask/${id}.webp`,
  topAspect: geometry.products[id]?.top ?? 1,
  base: geometry.products[id]?.base ?? 0.92,
  aspect: geometry.products[id]?.aspect ?? 1,
});

export const products = [
  product("firin", "kruvasan", "Tereyağlı Kruvasan", 65, { kind: "croissant" }, "Kat kat tereyağlı hamur"),
  product("firin", "tarcinli-rulo", "Tarçınlı Rulo", 70, { kind: "roll", glaze: "#f6ecdc" }, "Krem peynir kremalı"),
  product("firin", "muffin", "Yaban Mersinli Muffin", 55, { kind: "muffin" }, "Bol yaban mersinli"),
  product("firin", "limonlu-kek", "Limonlu Kek", 50, { kind: "slice" }, "Limon glazürlü, nemli"),
  product("firin", "cookie", "Damla Çikolatalı Cookie", 45, { kind: "cookie" }, "Dışı çıtır, içi yumuşak"),
  product("tatli", "meyveli-tart", "Meyveli Tart", 95, { kind: "tart", fruit: "#c2384f" }, "Çilek ve yaban mersini"),
  product("tatli", "cupcake", "Çilekli Cupcake", 65, { kind: "muffin" }, "Vanilyalı krema, taze çilek"),
  product("tatli", "donut", "Pembe Donut", 55, { kind: "donut", glaze: "#f1a7b5" }, "Çilekli glaze, renkli şeker"),
  product("tatli", "brownie", "Cevizli Brownie", 70, { kind: "brownie" }, "Yoğun çikolata, cevizli"),
  product("firin", "cilekli-danish", "Çilekli Danish", 75, { kind: "tart", fruit: "#c2384f" }, "Vanilyalı krema, taze çilek"),
  product("firin", "babka", "Çikolatalı Babka", 80, { kind: "roll", glaze: "#5a3020" }, "Örgü brioche, bitter çikolata"),
  product("firin", "kakuleli-dugum", "Kakuleli Düğüm", 70, { kind: "roll", glaze: "#f2e2c4" }, "Kakule ve inci şeker"),
  product("tatli", "san-sebastian", "San Sebastian Cheesecake", 110, { kind: "slice" }, "Yanık yüzey, kremsi iç"),
  product("firin", "fistikli-rulo", "Antep Fıstıklı Rulo", 85, { kind: "roll", glaze: "#b5c36a" }, "Fıstık kreması, çekilmiş fıstık"),
];

export const productById = Object.fromEntries(products.map((item) => [item.id, item]));
export const boxById = Object.fromEntries(boxSizes.map((item) => [item.id, item]));

// Restoranın yönetim panelindeki değişiklikleri (fiyat, satışta mı, kutu ve sos fiyatları) uygulamak için; panel
// bağlandığında açılışta bir kez, sahne çizilmeden önce çağrılacak (şimdilik bağlı değil). Biçim: { products: { id: { price, available } }, boxes: { id: { price } },
// extras: { id: { price, available } } }. Bilinmeyen kimlikler ve geçersiz değerler yok sayılır.
export function applyCatalog(catalog) {
  if (!catalog || typeof catalog !== "object") return;
  const apply = (list, changes) => {
    if (!changes || typeof changes !== "object") return;
    for (const item of list) {
      const change = changes[item.id];
      if (!change) continue;
      if (Number.isFinite(change.price) && change.price >= 0 && change.price < 100000) item.price = Math.round(change.price * 100) / 100;
      if (typeof change.available === "boolean" && "available" in item) item.available = change.available;
    }
  };
  apply(products, catalog.products);
  apply(boxSizes, catalog.boxes);
  apply(extras, catalog.extras);
}
extras.forEach((item) => { item.available = true; });

export function formatPrice(value) {
  return `₺${value.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}`;
}

// Kutu + ürünler + ekstralar + (varsa) not kartı.
export function calculateTotal({ boxId, items, extras: extraIds = [], note }) {
  const box = boxById[boxId];
  const itemsTotal = items.reduce((sum, id) => sum + (productById[id]?.price || 0), 0);
  const extrasTotal = extraIds.reduce((sum, id) => sum + (extraById[id]?.price || 0), 0);
  return (box ? box.price : 0) + itemsTotal + extrasTotal + (note && note.trim() ? GIFT_NOTE_PRICE : 0);
}
