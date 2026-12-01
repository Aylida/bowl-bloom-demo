import { platePhotos } from "./platePhotos";

export const categories = [
  {
    id: "base",
    label: "Taban",
    title: "Tabanını seç",
    subtitle: "Her güzel kase bir yerden başlar.",
    max: 1,
  },
  {
    id: "protein",
    label: "Protein",
    title: "Proteinini seç",
    subtitle: "Doyurucu ve lezzetli bir şeyler.",
    max: 1,
  },
  {
    id: "toppings",
    label: "Malzemeler",
    title: "Malzemelerini ekle",
    subtitle: "Biraz çıtırlık, bolca renk.",
    max: 5,
  },
  {
    id: "meze",
    label: "Meze",
    title: "Mezeni seç",
    subtitle: "Kasene eşlik eden küçük lezzetler.",
    max: 2,
  },
  {
    id: "sauce",
    label: "Sos",
    title: "Sosunu seç",
    subtitle: "Lezzeti tamamlayan son dokunuş.",
    max: 2,
  },
];

// Malzeme görsellerinin bulunduğu klasörler (public/assets/<klasör>/gastronom).
const FOLDERS = {
  base: "base",
  protein: "protein",
  toppings: "toppings",
  meze: "meze",
  sauce: "sauce",
};

// Soslar kaseye dökülür; tezgâhta şişe görseliyle durur.
const SAUCE_BOTTLES = ["tahini", "teriyaki", "spicy-mayo", "lemon-herb"];

const item = (category, id, name, price) => {
  const root = `/assets/${FOLDERS[category]}`;
  const folder = `${root}/gastronom`;

  return {
    id,
    name,
    category,
    price,
    // Tezgâhta duran, arka planı kesilmiş gastronom.
    image: SAUCE_BOTTLES.includes(id)
      ? `${root}/${id}.webp`
      : `${folder}/pan/${id}.webp`,
    // Kasede görünen, arka planı kesilmiş plate fotoğrafı (eklendiyse).
    plate: platePhotos.includes(id)
      ? `${root}/plate/bowl/${id}.webp`
      : null,
  };
};

export const ingredients = [
  // ==========================================
  // BASE
  // ==========================================

  item("base", "rice", "Beyaz Pirinç", 90),
  item("base", "quinoa", "Kinoa", 110),
  item("base", "soba", "Soba Eriştesi", 105),
  item("base", "romaine", "Marul", 85),
  item("base", "lettuce", "Aysberg Marul", 80),
  item("base", "arugula", "Roka", 85),
  item("base", "mixed-greens", "Karışık Yeşillik", 90),
  item("base", "couscous", "Kuskus", 95),
  item("base", "pearl-couscous", "İnci Kuskus", 105),
  item("base", "orzo", "Arpa Şehriye", 95),
  item("base", "whole-wheat-pasta", "Tam Buğday Makarna", 100),
  item("base", "mashed-potatoes", "Patates Püresi", 100),
  item("base", "roasted-potatoes", "Fırın Patates", 100),
  item("base", "oatmeal", "Yulaf Lapası", 85),
  item("base", "rolled-oats", "Yulaf Ezmesi", 80),

  // ==========================================
  // PROTEIN
  // ==========================================

  item("protein", "chicken", "Izgara Tavuk Göğsü", 95),
  item("protein", "crispy-chicken", "Çıtır Tavuk", 105),
  item("protein", "beef", "Dana Şerit", 170),
  item("protein", "meatballs", "Köfte", 130),
  item("protein", "salmon", "Izgara Somon", 145),
  item("protein", "calamari", "Kalamar", 150),
  item("protein", "tofu", "Çıtır Tofu", 80),
  item("protein", "falafel", "Falafel", 75),

  // ==========================================
  // TOPPINGS
  // ==========================================

  item("toppings", "avocado", "Avokado", 50),
  item("toppings", "cherry-tomato", "Çeri Domates", 25),
  item("toppings", "baby-corn", "Bebek Mısır", 30),
  item("toppings", "broccoli", "Brokoli", 30),
  item("toppings", "brussels-sprouts", "Çıtır Brüksel Lahanası", 40),
  item("toppings", "bell-peppers", "Izgara Biber", 35),
  item("toppings", "zucchini", "Izgara Kabak", 30),
  item("toppings", "mushrooms", "Mantar", 35),
  item("toppings", "caramelized-onions", "Karamelize Soğan", 30),
  item("toppings", "sweet-potatoes", "Fırın Tatlı Patates", 40),
  item("toppings", "kidney-beans", "Kırmızı Fasulye", 25),
  item("toppings", "radish", "Turp", 20),
  item("toppings", "pickles", "Turşu", 20),
  item("toppings", "jalapeno", "Jalapeño Biberi", 20),
  item("toppings", "nacho-chips", "Nacho Cipsi", 30),

  // ==========================================
  // MEZE
  // ==========================================

  item("meze", "avocado-dressing", "Avokado Ezmesi", 35),
  item("meze", "greek-yogurt", "Süzme Yoğurt", 25),
  item("meze", "honey-mustard", "Ballı Hardal", 30),
  item("meze", "truffle-mayo", "Trüflü Mayonez", 40),

  // ==========================================
  // SAUCE
  // ==========================================

  item("sauce", "tahini", "Tahin", 25),
  item("sauce", "teriyaki", "Teriyaki", 30),
  item("sauce", "spicy-mayo", "Acı Mayonez", 30),
  item("sauce", "lemon-herb", "Limonlu Ot Sos", 25),
];
