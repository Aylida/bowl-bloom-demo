// Bowl oluşturucunun malzemeleri: Hilal Polat / bowl-bloom projesinden
// (src/data/ingredients.js ve public/assets). İsimler ve fotoğraflar onun.
// Fiyatlar Bowl Bloom menüsünden: menüde karşılığı olanlar menü fiyatını alır,
// olmayanlar menüdeki benzerlerine göre tahmin edildi ("tahmini").
//
// photo.plate: kasede görünen, arka planı kesilmiş fotoğraf
// photo.pan:   tezgâhtaki gastronom tepsisinin fotoğrafı

const PLATES = new Set([
  "arugula", "couscous", "lettuce", "mashed-potatoes", "mixed-greens", "oatmeal", "orzo", "pearl-couscous",
  "quinoa", "roasted-potatoes", "rolled-oats", "romaine", "soba", "rice", "whole-wheat-pasta",
  "beef", "calamari", "crispy-chicken", "tofu", "falafel", "chicken", "meatballs", "salmon",
  "avocado", "baby-corn", "broccoli", "caramelized-onions", "cherry-tomato", "zucchini", "jalapeno",
  "kidney-beans", "nacho-chips", "pickles", "radish", "sweet-potatoes", "bell-peppers", "brussels-sprouts",
  "avocado-dressing", "greek-yogurt", "honey-mustard", "truffle-mayo",
  "black-sesame", "chia", "sesame-seeds", "sunflower",
]);

const item = (folder, id, name, price) => ({
  id,
  name,
  price,
  photo: {
    plate: PLATES.has(id) ? `/assets/${folder}/plate/bowl/${id}.webp` : null,
    pan: `/assets/${folder}/gastronom/pan/${id}.webp`,
  },
  // Tabanın sol ve sağ yarısı: iki taban seçilince birlikte bir daire oluşturur
  // (bowl-builder/scripts/split_half_bases.py ile üretildi).
  half:
    folder === "base"
      ? { left: `/assets/base/plate/bowl/half-base/${id}-left.webp`, right: `/assets/base/plate/bowl/half-base/${id}-right.webp` }
      : null,
});

export const bowlBases = [
  item("base", "rice", "Beyaz Pirinç", 418), // menüde: Pilav
  item("base", "quinoa", "Kinoa", 438), // tahmini
  item("base", "soba", "Soba Eriştesi", 438), // tahmini
  item("base", "romaine", "Marul", 418), // menüde: Salata
  item("base", "lettuce", "Aysberg Marul", 418), // menüde: Salata
  item("base", "arugula", "Roka", 418), // menüde: Salata
  item("base", "mixed-greens", "Karışık Yeşillik", 418), // menüde: Salata
  item("base", "couscous", "Kuskus", 418), // tahmini
  item("base", "pearl-couscous", "İnci Kuskus", 428), // tahmini
  item("base", "orzo", "Arpa Şehriye", 418), // tahmini
  item("base", "whole-wheat-pasta", "Tam Buğday Makarna", 428), // tahmini
  item("base", "mashed-potatoes", "Patates Püresi", 428), // tahmini
  item("base", "roasted-potatoes", "Fırın Patates", 428), // tahmini
  item("base", "oatmeal", "Yulaf Lapası", 418), // tahmini
  item("base", "rolled-oats", "Yulaf Ezmesi", 418), // tahmini
];

export const bowlMezes = [
  item("meze", "avocado-dressing", "Avokado Ezmesi", 0), // fiyata dahil
  item("meze", "greek-yogurt", "Süzme Yoğurt", 0), // fiyata dahil
  item("meze", "honey-mustard", "Ballı Hardal", 0), // fiyata dahil
  item("meze", "truffle-mayo", "Trüflü Mayonez", 0), // fiyata dahil
];

export const bowlProteins = [
  item("protein", "chicken", "Izgara Tavuk Göğsü", 294), // menüde: Fırın Tavuk
  item("protein", "crispy-chicken", "Çıtır Tavuk", 294), // menüde: Tatlı & Acı Tavuk
  item("protein", "beef", "Dana Şerit", 402), // menüde: Dana Tiftik
  item("protein", "meatballs", "Köfte", 278), // menüde: Kızarmış Çıtır Köfte
  item("protein", "salmon", "Izgara Somon", 442), // menüde: Fırın Somon
  item("protein", "calamari", "Kalamar", 398), // tahmini
  item("protein", "tofu", "Çıtır Tofu", 248), // tahmini
  item("protein", "falafel", "Falafel", 238), // menüde: Falafel
];

export const bowlToppings = [
  item("toppings", "avocado", "Avokado", 122), // menüde: Avokado
  item("toppings", "cherry-tomato", "Çeri Domates", 62), // tahmini
  item("toppings", "baby-corn", "Bebek Mısır", 68), // tahmini
  item("toppings", "broccoli", "Brokoli", 68), // tahmini
  item("toppings", "brussels-sprouts", "Çıtır Brüksel Lahanası", 88), // tahmini
  item("toppings", "bell-peppers", "Izgara Biber", 72), // tahmini
  item("toppings", "zucchini", "Izgara Kabak", 68), // tahmini
  item("toppings", "mushrooms", "Mantar", 78), // tahmini
  item("toppings", "caramelized-onions", "Karamelize Soğan", 62), // tahmini
  item("toppings", "sweet-potatoes", "Fırın Tatlı Patates", 88), // tahmini
  item("toppings", "kidney-beans", "Kırmızı Fasulye", 58), // tahmini
  item("toppings", "radish", "Turp", 48), // tahmini
  item("toppings", "pickles", "Turşu", 48), // tahmini
  item("toppings", "jalapeno", "Jalapeño Biberi", 52), // tahmini
  item("toppings", "nacho-chips", "Nacho Cipsi", 72), // tahmini
];

// Hilal'in projesindeki tohum görselleri (public/assets/finish); garnitür olarak, ücretsiz.
export const bowlGarnishes = [
  item("finish", "sesame-seeds", "Susam", 0),
  item("finish", "black-sesame", "Siyah Susam", 0),
  item("finish", "chia", "Chia Tohumu", 0),
  item("finish", "sunflower", "Ayçekirdeği", 0),
];

// Soslar kaseye spiral çizerek dökülür; renkler Hilal'in SaucePourAnimation.js dosyasından.
const sauce = (id, name, price, pour) => ({ id, name, price, thumb: `/assets/sauce/${id}.webp`, pour });

export const bowlSauces = [
  sauce("tahini", "Tahin", 0, { main: "#D6AE68", light: "#F4D9A2", shadow: "#6E4C22", thickness: 0.6, seed: 3.1 }),
  sauce("teriyaki", "Teriyaki", 0, { main: "#71391F", light: "#AD7046", shadow: "#2E140B", thickness: 0.52, seed: 7.7 }),
  sauce("spicy-mayo", "Acı Mayonez", 0, { main: "#F28B51", light: "#FFC18E", shadow: "#8A3B20", thickness: 0.58, seed: 12.4 }),
  sauce("lemon-herb", "Limonlu Ot Sos", 0, { main: "#B9C96D", light: "#E2E8A0", shadow: "#566626", thickness: 0.46, seed: 19.2 }),
];
