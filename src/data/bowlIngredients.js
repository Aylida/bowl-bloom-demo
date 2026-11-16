// Bowl oluşturucunun malzemeleri: Hilal Polat / bowl-bloom projesinden
// (src/data/ingredients.js ve public/assets). İsimler, fiyatlar ve fotoğraflar onun.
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
});

export const bowlBases = [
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
];

export const bowlMezes = [
  item("meze", "avocado-dressing", "Avokado Ezmesi", 35),
  item("meze", "greek-yogurt", "Süzme Yoğurt", 25),
  item("meze", "honey-mustard", "Ballı Hardal", 30),
  item("meze", "truffle-mayo", "Trüflü Mayonez", 40),
];

export const bowlProteins = [
  item("protein", "chicken", "Izgara Tavuk Göğsü", 95),
  item("protein", "crispy-chicken", "Çıtır Tavuk", 105),
  item("protein", "beef", "Dana Şerit", 170),
  item("protein", "meatballs", "Köfte", 130),
  item("protein", "salmon", "Izgara Somon", 145),
  item("protein", "calamari", "Kalamar", 150),
  item("protein", "tofu", "Çıtır Tofu", 80),
  item("protein", "falafel", "Falafel", 75),
];

export const bowlToppings = [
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
  sauce("tahini", "Tahin", 25, { main: "#D6AE68", light: "#F4D9A2", shadow: "#6E4C22", thickness: 0.6, seed: 3.1 }),
  sauce("teriyaki", "Teriyaki", 30, { main: "#71391F", light: "#AD7046", shadow: "#2E140B", thickness: 0.52, seed: 7.7 }),
  sauce("spicy-mayo", "Acı Mayonez", 30, { main: "#F28B51", light: "#FFC18E", shadow: "#8A3B20", thickness: 0.58, seed: 12.4 }),
  sauce("lemon-herb", "Limonlu Ot Sos", 25, { main: "#B9C96D", light: "#E2E8A0", shadow: "#566626", thickness: 0.46, seed: 19.2 }),
];
