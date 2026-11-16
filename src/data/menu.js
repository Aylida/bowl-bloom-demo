// Bowl Bloom menüsü. Bütün isimler ve fiyatlar bu dosyada.
// `swatch` ve `art` alanları yalnızca görseller içindir (renkler).

export const PRICE_VALID_DATE = "01.08.2026";

// 1) BAZ: bowl fiyatını belirler (3 meze dahil)
export const bases = [
  { id: "burrito", name: "Dürüm", en: "Burrito", price: 418, swatch: ["#f2d9a4", "#c99a55"] },
  { id: "salad", name: "Salata", en: "Salad", price: 418, swatch: ["#9cc56f", "#4d7d38"] },
  { id: "rice", name: "Pilav", en: "Rice", price: 418, swatch: ["#fffdf6", "#ddd2bb"] },
  { id: "salad-rice", name: "Salata + Pilav", en: "Salad & Rice", price: 428, swatch: ["#fffdf6", "#7fae5a"] },
];

// 2) MEZE: 3 seçim, fiyata dahil
export const mezes = [
  { id: "girit", name: "Girit Ezme", note: "vegan", isNew: true, art: { fill: "#ebe4c8", dots: ["#7c9248", "#5d7a36", "#d4c99c"] } },
  { id: "pancar", name: "Pancarlı Yoğurt", note: "ayçekirdekli", isNew: true, art: { fill: "#b23a6e", dots: ["#e2bb62", "#d77aa3", "#8f2453"] } },
  { id: "patlican", name: "Narlı Köz Patlıcan", isNew: true, art: { fill: "#8c6c4c", dots: ["#c0213a", "#e24a62", "#5e4630"] } },
  { id: "cigkofte", name: "Çiğ Köfte", note: "vegan tartar", isNew: true, art: { fill: "#9a3420", dots: ["#6c8f3a", "#c25a3a", "#5e1d12"] } },
  { id: "humus", name: "Köz Biberli & Kuru Domatesli Humus", art: { fill: "#e3c896", dots: ["#c4432b", "#9a2a1c", "#b39a64"] } },
  { id: "misir", name: "Labneli & Yoğurtlu Mısır", isNew: true, art: { fill: "#f4efe1", dots: ["#f0bf2c", "#e6a91e", "#87a35a"] } },
];
mezes.forEach((m) => (m.swatch = [m.art.fill, m.art.dots[0]]));

// 3) PROTEİN: fiyata eklenir
export const proteins = [
  { id: "dana", name: "Dana Tiftik", en: "Shredded Beef", price: 402, swatch: ["#93583a", "#56301f"],
    art: { kind: "shred", colors: ["#6b3a26", "#814a30", "#56301f", "#93583a"] } },
  { id: "tatli-aci", name: "Tatlı & Acı Tavuk", en: "Sweet & Spicy Chicken", price: 294, swatch: ["#e07a3a", "#a8401a"],
    art: { kind: "chunks", colors: ["#c9581f", "#b34a18", "#d86a2c"], specks: ["#f6ecd2", "#9c1f12"] } },
  { id: "doner", name: "Fesleğenli & Domates Soslu Döner", en: "Doner w/ Basil & Tomato Sauce", price: 322, swatch: ["#c08350", "#c0392b"],
    art: { kind: "doner", colors: ["#a8673c", "#bd7a48", "#8f5530", "#c98d58"] } },
  { id: "firin-tavuk", name: "Taze Baharatlı Fırın Tavuk", en: "Roasted Chicken w/ Fresh Herbs", price: 294, swatch: ["#e3b475", "#b07a3e"],
    art: { kind: "chunks", colors: ["#d9a463", "#c98f4e", "#e3b475"], specks: ["#4f8a3a", "#2f6a2a"] } },
  { id: "somon", name: "Fırın Somon", en: "Baked Salmon", price: 442, prep: 20, isNew: true, swatch: ["#f6a07a", "#d9643a"],
    art: { kind: "salmon" } },
  { id: "falafel", name: "Falafel", price: 238, prep: 4, swatch: ["#a8763a", "#6b4219"], art: { kind: "falafel" } },
  { id: "keci", name: "Kızarmış Keçi Peyniri", en: "Grilled Goat Cheese", price: 258, prep: 4, swatch: ["#fbf4e2", "#c79a5a"],
    art: { kind: "cheese" } },
  { id: "kofte", name: "Kızarmış Çıtır Köfte", en: "Crispy Fried Meatballs", price: 278, prep: 4, swatch: ["#a35a2e", "#5e2a16"],
    art: { kind: "meatball" } },
];

// 4) EXTRA: fiyata eklenir
export const extras = [
  { id: "parmesan", name: "Parmesan", price: 102, swatch: ["#f6eab8", "#d6bf78"] },
  { id: "avokado", name: "Avokado", price: 122, swatch: ["#c9dc7d", "#4e6b2b"] },
  { id: "burrata", name: "Burrata", en: "Burrata Cheese", price: 382, swatch: ["#ffffff", "#e6dcc6"] },
];

// 5–7) GARNİTÜR, SOS, BAHARAT: ücretsiz.
// Menüde bu adımlar için liste yok; aşağıdakiler ÖRNEK seçeneklerdir, gerçek listeyle değiştirin.
export const garnishes = [
  { id: "sogan", name: "Kırmızı Soğan Turşusu", kind: "onion", swatch: ["#f2a3c4", "#d4528a"] },
  { id: "nar", name: "Nar Taneleri", kind: "pomegranate", swatch: ["#e0485f", "#a3152e"] },
  { id: "nane", name: "Taze Nane", kind: "mint", swatch: ["#7cc27a", "#3f8a45"] },
  { id: "roka", name: "Roka", kind: "rocket", swatch: ["#7aa64e", "#4a7428"] },
  { id: "lahana", name: "Mor Lahana", kind: "cabbage", swatch: ["#a36bb8", "#6a2f7d"] },
  { id: "susam", name: "Kavrulmuş Susam", kind: "sesame", swatch: ["#f6ead0", "#cdb98a"] },
];

export const sauces = [
  { id: "tahin", name: "Tahin Sos", color: "#d6bc8c", swatch: ["#e8d4ab", "#bfa06a"] },
  { id: "yogurt-nane", name: "Yoğurtlu Nane Sos", color: "#eef2e4", swatch: ["#ffffff", "#a9c79a"] },
  { id: "harissa", name: "Harissa", note: "acı", color: "#b8321f", swatch: ["#d9553a", "#8f2214"] },
  { id: "nar-eksisi", name: "Nar Ekşili Sos", color: "#6e1a24", swatch: ["#9a2c3a", "#4d0f18"] },
  { id: "limon-zeytinyagi", name: "Limonlu Zeytinyağı", color: "#d8c34a", swatch: ["#efe08a", "#b5a02e"] },
];

export const spices = [
  { id: "sumak", name: "Sumak", color: "#7a1f2b", swatch: ["#a8394a", "#5e1520"] },
  { id: "pul-biber", name: "Pul Biber", color: "#c23b22", swatch: ["#e0583a", "#8f2414"] },
  { id: "zahter", name: "Zahter", color: "#6b7a3a", swatch: ["#93a35a", "#4e5a26"] },
  { id: "kimyon", name: "Kimyon", color: "#9b6b3a", swatch: ["#c08f58", "#6e4a24"] },
  { id: "corek-otu", name: "Çörek Otu", color: "#1c1c1c", swatch: ["#4a4a4a", "#111111"] },
];

// İÇECEKLER
const d = (id, name, price, more = {}) => ({ id, name, price, ...more });

export const drinkGroups = [
  {
    id: "sicak-kahve", title: "Sıcak Kahveler",
    items: [
      d("espresso", "Espresso", 152),
      d("double-espresso", "Double Espresso", 172),
      d("americano", "Americano", 182),
      d("filter", "Filter Coffee", 174),
      d("flat-white", "Flat White", 192),
      d("cappuccino", "Cappuccino", 192),
      d("latte", "Cafe Latte", 194),
      d("matcha-latte", "Matcha Latte", 274),
      d("turk-kahvesi", "Türk Kahvesi", 94),
      d("turk-cayi", "Türk Çayı", 86),
    ],
  },
  {
    id: "soguk-kahve", title: "Soğuk Kahveler",
    items: [
      d("ice-americano", "Ice Americano", 192),
      d("ice-latte", "Ice Latte", 204),
      d("ice-filter", "Ice Filter Coffee", 184),
      d("ice-matcha", "Ice Matcha Latte", 284),
    ],
  },
  {
    id: "soguk-icecek", title: "Soğuk İçecekler", note: "Uludağ Premium Su hariç hepsi 108₺",
    items: [
      d("cola", "Coca Cola Original / Zero", 108),
      d("sprite", "Sprite", 108),
      d("fuse", "Fuse Tea Limon / Şeftali", 108),
      d("su", "Uludağ Premium Su", 82),
      d("maden-suyu", "Uludağ Premium Maden Suyu", 108),
      d("ayran", "Özerhisar Ayran", 108),
    ],
  },
  {
    id: "kombucha", title: "Kombucha", note: "Hepsi 222₺", prefix: "Kombucha",
    items: [
      d("kombucha-yasemin", "Yasemin", 222),
      d("kombucha-lavanta", "Lavanta", 222),
      d("kombucha-lime", "Lime & Nane", 222),
      d("kombucha-ananas", "Ananas & Hibiskus", 222),
      d("kombucha-zencefil", "Zencefil", 222),
    ],
  },
  {
    id: "kvass", title: "Kvass", note: "Hepsi 178₺", prefix: "Kvass",
    items: [d("kvass-sade", "Sade", 178), d("kvass-acili", "Acılı", 178)],
  },
  {
    id: "premium-tea", title: "Premium Tea", note: "Hepsi 158₺", prefix: "Premium Tea",
    items: [
      d("tea-earl-grey", "Earl Grey", 158),
      d("tea-mandalina", "Mandalina", 158),
      d("tea-hibiskus", "Hibiskus & Nar & Karadut", 158),
    ],
  },
  {
    id: "sarap", title: "Şarap", note: "Kadeh / şişe",
    items: [
      d("kalecik", "Kalecik Karası", 465, { sub: "Kırmızı", detail: "Vinkara · Kalecik/Ankara", serving: "Kadeh" }),
      d("okuzgozu", "Öküzgözü-Boğazkere", 2045, { sub: "Kırmızı", detail: "HUS · Urla/İzmir", serving: "Şişe" }),
      d("hasandede", "Hasandede", 465, { sub: "Beyaz", detail: "Vinkara · Kalecik/Ankara", serving: "Kadeh" }),
      d("emir", "Emir", 2045, { sub: "Beyaz", detail: "HUS · Urla/İzmir", serving: "Şişe" }),
      d("minoj", "Minoj", 465, { sub: "Rose", detail: "Vinkara · Kalecik/Ankara", serving: "Kadeh" }),
      d("an", "“AN”", 2045, { sub: "Rose", detail: "HUS · Urla/İzmir", serving: "Şişe" }),
    ],
  },
  {
    id: "bira", title: "Bira",
    items: [
      d("bud", "Bud", 272, { detail: "33cl" }),
      d("becks", "Beck's", 272, { detail: "33cl" }),
      d("corona", "Corona", 302, { detail: "35,5cl" }),
      d("miller", "Miller", 272, { detail: "33cl" }),
      d("efes-glutensiz", "Efes Glutensiz", 292, { detail: "50cl" }),
      d("stella", "Stella Artois", 292, { detail: "44cl" }),
    ],
  },
];

// Sipariş özetinde kullanılacak tam ad (ör. "Kombucha Lavanta", "Emir (şişe)")
for (const g of drinkGroups) {
  for (const it of g.items) {
    let label = g.prefix ? `${g.prefix} ${it.name}` : it.name;
    if (it.serving) label += ` (${it.serving.toLowerCase()})`;
    else if (it.detail) label += ` ${it.detail}`;
    it.label = label;
  }
}

export const allDrinks = drinkGroups.flatMap((g) => g.items);

export const findIn = (list, id) => list.find((x) => x.id === id) || null;
