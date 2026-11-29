# Bakery Builder

Bowl Builder mantığında pastane kutusu oluşturucu, tek sahne halinde: pembe bir pastane tezgâhı, arkada cam vitrinde tabaklarda ürünler (isim ve fiyat etiketli), önde açık kutu, solda kasa (toplam fiyat), sağda ekstra sos kapları. Vitrindeki ürüne dokununca ürün kutudaki yerine uçar; kutudaki ürüne dokununca çıkar. Alttaki çubuktan kutu boyu (küçük 4 / orta 6 / büyük 20) seçilir. "Kutuyu Kapat" kurdele + not kartı penceresini açar; onaylayınca kutunun kapak yukarıdan iner, ürünler pencereden görünür, kurdele ve fiyonk bağlanır.

## Çalıştırma

```
npm install
npm start
```

Üretim için `npm run build` komutu `build` klasörünü oluşturur; herhangi bir statik sunucuya yüklenebilir. Testler: `npm test`.

## Adresler

| Adres | Görünüm |
| --- | --- |
| `/` | Tam sayfa oluşturucu |
| `/?view=embed` | Dar alanlar ve iframe için mobil görünüm, altta toplam fiyat çubuğu |
| `/?preset=kahvalti` | Hazır kutu yüklü açılır (`cay-saati`, `tatli-kacamak` da geçerli) |

İki parametre birlikte kullanılabilir: `/?view=embed&preset=cay-saati`.

## Görseller

Ham görseller `kaynak/` klasöründe durur (build'e girmez). Siteye giden hali bir script üretir:

```
python scripts/prepare_images.py
```

Yalnızca yeni ya da değişen görseller işlenir (çıktı kaynaktan yeniyse atlanır). Scriptteki eşikleri ya da ölçüleri değiştirdiysen hepsini baştan üretmek için `python scripts/prepare_images.py --all` çalıştır.

Script (Python + Pillow + NumPy gerekir):

- `kaynak/products/`: ürünlerin beyaz arka planını siler, ürünü sınırından sıkı kırpar → `public/assets/products/<id>.webp`
- `kaynak/sahne/`: arka planları (geniş ekran için yatay, telefon için dikey `BG_MOBILE`) alır ve ekran sahneden büyük olunca boşluk net kalsın diye kenarlarından uzatır; kasa, tabak, sos kapları ve kutuları stüdyo zemininden dekupe eder → `public/assets/scene/`
- `kaynak/ustten/`: kutunun içi tam üstten görünür. Ürünlerin üstten fotoğrafları → `public/assets/products/top/<id>.webp`; üstten açık ve kapalı kutular (kese kâğıtlı, "Bakery Bloom" baskılı) → `public/assets/scene/box-<boy>-open.webp` / `-closed.webp` (kapalı kutunun penceresi şeffaf yapılır); önden kasa → `scene/kasa.webp`
- kutu zeminini (kese kâğıdı alanı) ve kapak penceresini otomatik ölçüp `src/data/boxGeometry.json` dosyasına yazar

Ham görsellerin **beyaz (ya da açık gri) zeminde** çekilmiş olması yeterli. Ürünler kutuda gerçek boyutlarına göre (`SIZE_CM`, kutunun `floorCm` genişliğine oranla) dizilir. Vitrindeki raf yükseklikleri ve kutunun sahnedeki genişliği `src/components/BakeryBuilder.js` başındaki `LAYOUTS` içinde: `wide` (yatay sahne) ve `phone` (700px altı, dikey sahne; yana kaydırma yok, soslar vitrinin üstündeki duvar rafında, kasa gizli).

Vitrindeki ürünler 3/4 açılı fotoğraflarla (`kaynak/products`), kutunun içi üstten fotoğraflarla gösterilir. Seçilen soslar kutudaki ürünlerin üstüne spiral olarak dökülür (`BakeryBox.js` içinde `drizzlePath`). `kaynak/ilham/` sadece tasarım referansıdır, siteye girmez.

**Yeni ürün eklemek için:** görseli `kaynak/products/` içine koy, `scripts/prepare_images.py` içindeki `PRODUCTS` eşlemesine `"urun-id": "dosya.jpg"` satırını ekle, scripti çalıştır, sonra ürünü `src/data/products.js` listesine ekle. Ürün aynı açıdan (hafif yukarıdan, 3/4) ve beyaz zeminde çekilmiş olmalı.


| Ürün kimliği | Ürün | Kategori | Fiyat |
| --- | --- | --- | --- |
| `kruvasan` | Tereyağlı Kruvasan | Fırından | ₺65 |
| `tarcinli-rulo` | Tarçınlı Rulo | Fırından | ₺70 |
| `muffin` | Yaban Mersinli Muffin | Fırından | ₺55 |
| `limonlu-kek` | Limonlu Kek | Fırından | ₺50 |
| `cookie` | Damla Çikolatalı Cookie | Fırından | ₺45 |
| `meyveli-tart` | Meyveli Tart | Tatlılar | ₺95 |
| `cupcake` | Çilekli Cupcake | Tatlılar | ₺65 |
| `donut` | Pembe Donut | Tatlılar | ₺55 |
| `brownie` | Cevizli Brownie | Tatlılar | ₺70 |

## Kutular, ürünler ve fiyatlar

Hepsi `src/data/products.js` dosyasındadır: kutu boyları (`boxSizes`: kapasite ve sütun sayısı), kurdele renkleri (`ribbons`), not kartı ücreti ve ürün listesi. Hazır kutular `src/data/bakeryPresets.js` içindedir.

| Kutu | Yerleşim | Fiyat |
| --- | --- | --- |
| Küçük | 2 × 2 = 4 parça | ₺30 |
| Orta | 3 × 2 = 6 parça | ₺40 |
| Büyük | 5 × 4 = 20 parça | ₺50 |

## Başka bir siteye ekleme

**iframe ile (en kolayı).** Programı yayınladıktan sonra:

```html
<iframe src="https://YAYIN-ADRESI/?view=embed" title="Pastane kutusu oluşturucu" style="width:100%;height:820px;border:0"></iframe>
```

**React projesine bileşen olarak.** `src/components/`, `src/data/`, `src/assets/css/` ve `public/assets/` içeriğini aynı yapıyla kopyala, `framer-motion` ve `react-icons` paketlerini kur:

```jsx
import BakeryBuilder from "./components/BakeryBuilder";

<BakeryBuilder onTotalChange={(total) => console.log(total)} />
```

Hazır kutu için `resolveBakeryPreset` sonucundaki `preset` değerini `preset` prop'una ver.

## Yayın

Canlı adres: https://bakery.gastrocosmic.com (Cloudflare Worker `gastrocosmic-bakery`, yalnızca statik dosyalar).

```
npm run yayinla
```

Uygulamayı derler, `cloudflare/wrangler.jsonc` ile Cloudflare'e yükler ve canlı adresi kontrol eder. GitHub'a göndermek siteyi güncellemez; yayın bu komutla yapılır.
