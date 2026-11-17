// Bowl Bloom menüsü. Bütün isimler ve fiyatlar bu dosyada.
// Bowl malzemeleri (menü ve bowl oluşturucu ortak) ayrı dosyada: bowlIngredients.js.

export const PRICE_VALID_DATE = "01.08.2026";

// İÇECEKLER
const d = (id, name, price, more = {}) => ({ id, name, price, ...more });

// Şimdilik sade tutuldu (her içeceğe ileride görsel hazırlanacak).
export const drinkGroups = [
  {
    id: "sicak-kahve", title: "Sıcak Kahveler",
    items: [
      d("americano", "Americano", 182),
      d("latte", "Cafe Latte", 194),
      d("matcha-latte", "Matcha Latte", 274),
      d("turk-kahvesi", "Türk Kahvesi", 94),
    ],
  },
  {
    id: "soguk-kahve", title: "Soğuk Kahveler",
    items: [
      d("ice-latte", "Ice Latte", 204),
      d("ice-matcha", "Ice Matcha Latte", 284),
    ],
  },
  {
    id: "soguk-icecek", title: "Soğuk İçecekler",
    items: [
      d("cola", "Coca Cola Original / Zero", 108),
      d("ayran", "Özerhisar Ayran", 108),
      d("su", "Uludağ Premium Su", 82),
    ],
  },
  {
    id: "kombucha", title: "Kombucha", note: "Hepsi 222₺", prefix: "Kombucha",
    items: [
      d("kombucha-lavanta", "Lavanta", 222),
      d("kombucha-zencefil", "Zencefil", 222),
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

// İçecek fotoğrafları (Hilal'in public/assets/drinks görsellerinin küçük webp kopyaları).
// Bowl oluşturucunun içecek adımında ve sepette görünür; görseli olmayanlarda bardak simgesi kalır.
const DRINK_PHOTOS = {
  americano: "americano",
  latte: "cafe-latte",
  "matcha-latte": "matcha-latte",
  "turk-kahvesi": "turk-kahvesi",
  "ice-latte": "ice-latte",
  "ice-matcha": "ice-matcha-latte",
};
for (const g of drinkGroups) {
  for (const it of g.items) {
    if (DRINK_PHOTOS[it.id]) it.thumb = `/assets/drinks/web/${DRINK_PHOTOS[it.id]}.webp`;
  }
}

export const allDrinks = drinkGroups.flatMap((g) => g.items);

export const findIn = (list, id) => list.find((x) => x.id === id) || null;
