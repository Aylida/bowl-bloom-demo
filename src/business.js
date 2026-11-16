// İŞLETME AYARLARI
// Menü arayüzü (src/menu-ui) her işletme için aynıdır; bir işletmeyi uyarlamak için
// yalnızca bu dosyadaki bilgileri, renkleri ve menüyü değiştirmek yeterli.

import { bases, mezes, proteins, extras, drinkGroups, PRICE_VALID_DATE } from "./data/menu";

export const business = {
  name: "Bowl Bloom",
  tagline: "Bowl · Kahve · Kombucha",
  priceValidDate: PRICE_VALID_DATE,

  // Renkler: ana sayfa fotoğrafındaki zeytin yeşili duvar, krem ve pirinç (aplik) tonları.
  // paper = sayfa zemini, surface = kartlar, ink = yazı, accent = "Yeni" gibi küçük vurgular.
  theme: {
    brand: "#3a481c",
    onBrand: "#f1ecdf",
    accent: "#d9b56c",
    paper: "#3a481c",
    surface: "#435224",
    ink: "#f1ecdf",
    muted: "#bfc1a3",
    rule: "#56653a",
    soft: "#46562a",
  },

  // Ana sayfa: arka plan fotoğrafı (telefon için dikey, bilgisayar için yatay) ve butonlar
  home: {
    photoMobile: "/assets/banner/Gemini_Generated_Image_33p7u333p7u333p7.jpg",
    photoDesktop: "/assets/banner/Gemini_Generated_Image_twun68twun68twun.jpg",
    photoAlt: "Mermer masada iki bowl, matcha ve buzlu latte",
    actions: [
      { href: "/menu", label: "Menü" },
      { href: "/bowl", label: "Bowl Oluştur" },
    ],
  },

  // İsteğe bağlı bilgiler (boş bırakılanlar gösterilmez)
  info: {
    hours: "",
    phone: "",
    address: "",
    instagram: "",
    wifi: "",
  },
};

// MENÜ: gruplar > kategoriler > ürünler
// ürün: { name, desc, price | prices: [{ label, price }], tags: ["new", "vegan"] }
// kategori: { id, title, note, items, intro? }  (ürünlerde `sub` aynı kategori içinde ara başlık açar)
const row = (it) => ({
  name: it.name,
  desc: [it.en, it.note && it.note !== "vegan" ? it.note : null].filter(Boolean).join(" · ") || it.detail || "",
  price: it.price,
  label: it.serving,
  sub: it.sub,
  tags: [it.isNew && "new", (it.note || "").includes("vegan") && "vegan"].filter(Boolean),
});

export const menu = [
  {
    id: "bowl",
    title: "Bowl",
    intro: {
      formula: [
        { n: "1", label: "Baz" },
        { n: "3", label: "Meze" },
        { n: "1", label: "Protein" },
      ],
      text: "Fiyatı baz ve protein belirler, mezeler dahildir.",
    },
    sections: [
      { id: "baz", title: "Bazlar", note: "3 meze dahil", items: bases.map(row) },
      { id: "meze", title: "Mezeler", note: "3 tane seç", items: mezes.map((m) => ({ ...row(m), price: null })) },
      { id: "protein", title: "Proteinler", note: "Baz fiyatına eklenir", items: proteins.map(row) },
      { id: "extra", title: "Extralar", note: "İsteğe bağlı", items: extras.map(row) },
    ],
  },
  {
    id: "icecek",
    title: "İçecekler",
    sections: drinkGroups.map((g) => ({ id: g.id, title: g.title, note: g.note, items: g.items.map(row) })),
  },
];
