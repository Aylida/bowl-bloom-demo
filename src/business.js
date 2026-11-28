import { appHref } from "./lib/base";
// İŞLETME AYARLARI
// Menü arayüzü (src/menu-ui) her işletme için aynıdır; bir işletmeyi uyarlamak için
// yalnızca bu dosyadaki bilgileri, renkleri ve menüyü değiştirmek yeterli.

import { drinkGroups, PRICE_VALID_DATE } from "./data/menu";
import { bowlBases, bowlMezes, bowlProteins, bowlToppings, bowlGarnishes, bowlSauces } from "./data/bowlIngredients";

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
      { href: appHref("/menu"), label: "Menü" },
      { href: appHref("/bowl"), label: "Bowl Oluştur" },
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

const coffeeThumbs = {
  americano: "/assets/drinks/americano.png",
  latte: "/assets/drinks/cafe-latte.png",
  "matcha-latte": "/assets/drinks/matcha-latte.png",
  "turk-kahvesi": "/assets/drinks/turk-kahvesi.png",
  "ice-latte": "/assets/drinks/ice-latte.png",
  "ice-matcha": "/assets/drinks/ice-matcha-latte.png",
};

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
    // Malzemeler bowl oluşturucuyla aynı listeden gelir (data/bowlIngredients.js)
    sections: [
      { id: "baz", title: "Bazlar", note: "3 meze dahil", items: bowlBases.map((base) => ({ ...row(base), thumb: base.photo?.pan || base.thumb })) },
      { id: "meze", title: "Mezeler", note: "3 tane seç · dahil", items: bowlMezes.map((m) => ({ ...row(m), price: null, thumb: m.photo?.pan || m.thumb })) },
      { id: "protein", title: "Proteinler", note: "Baz fiyatına eklenir", items: bowlProteins.map((p) => ({ ...row(p), thumb: p.photo?.pan || p.thumb })) },
      { id: "extra", title: "Extralar", note: "İsteğe bağlı · en fazla 5", items: bowlToppings.map((t) => ({ ...row(t), thumb: t.photo?.pan || t.thumb })) },
      { id: "garnitur", title: "Garnitür", note: "Ücretsiz", items: bowlGarnishes.map((g) => ({ ...row(g), price: null, thumb: g.photo?.pan || g.thumb })) },
      { id: "sos", title: "Soslar", note: "Ücretsiz · en fazla 2", items: bowlSauces.map((s) => ({ ...row(s), price: null, thumb: s.photo?.pan || s.thumb })) },
    ],
  },
  {
    id: "icecek",
    title: "İçecekler",
    sections: drinkGroups.map((g) => ({
      id: g.id, title: g.title, note: g.note,
      items: g.items.map((it) => coffeeThumbs[it.id] ? { ...row(it), thumb: coffeeThumbs[it.id] } : row(it)),
    })),
  },
];
