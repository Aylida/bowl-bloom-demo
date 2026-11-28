# Bowl Bloom Demo

Bowl Bloom için örnek restoran sitesi. Masadaki QR kodla telefondan açılır, bu yüzden önce mobil için tasarlandı.

## Bölümler

| Adres | Ne var |
| --- | --- |
| `/menu` | **QR Menü** (tek başına): kategoriler, yapışkan kategori çubuğu, ₺ fiyatlar, menünün QR kodu, fiyat geçerlilik tarihi |
| `/bowl` | **Bowl Oluştur** (tek başına): 7 adımlı oluşturucu ve sipariş özeti |
| `/qr` | **İşletme için:** iki QR'ı (menü ve bowl) yazdırılabilir masa kartları olarak gösterir |
| `/` | **Ana sayfa:** fotoğraf, "Menü" ve "Bowl Oluştur" butonları |

Her QR yalnızca kendi sayfasını açar: menü QR'ı `/menu`, bowl QR'ı `/bowl`.

Bowl adımları: Taban (fiyatı belirler) → 3 Meze (dahil) → Protein (+) → Extra (+, en fazla 5) → Garnitür → Sos (en fazla 2) → İçecek → Özet.
Malzemeler dokunarak seçilir ya da kaseye sürüklenip bırakılır.

### Hilal Polat'ın bowl-bloom projesinden alınanlar

Bowl oluşturucunun malzemeleri ve görselleri Hilal Polat'ın `bowl-bloom` projesinden:

- `src/data/bowlIngredients.js`: malzemeler (onun `src/data/ingredients.js` dosyası). Fiyatlar Bowl Bloom menüsünden; menüde olmayanlar tahmini
- `src/components/bowl/BowlCluster.jsx`, `bowlLayout.js`, `SaucePour.jsx`: kasedeki yerleşim, düşme ve sos dökme animasyonları
- `public/assets/`: seramik kase, çelik tezgâh, malzeme ve gastronom fotoğrafları
- Garnitür adımı onun tohum görsellerini (susam, siyah susam, chia, ayçekirdeği) kullanır. Onun malzemeleri arasında baharat olmadığı için baharat adımı yok.

## Çalıştırma

```
npm install
npm run dev
```

- Bilgisayarda: `http://localhost:3002`
- Aynı Wi-Fi'deki telefonda: terminalde yazan `Network: http://192.168.x.x:3002`

Sayfadaki QR kod, localhost'tan açılsa bile bilgisayarın Wi-Fi adresini gösterir; telefonla okutunca site açılır.

## İçeriği değiştirme

- QR menüdeki isimler ve fiyatlar: **`src/data/menu.js`** (fiyat geçerlilik tarihi: `PRICE_VALID_DATE`)
- Bowl oluşturucunun malzemeleri: **`src/data/bowlIngredients.js`**

## Yayına alma (Cloudflare)

Demo **demo.gastrocosmic.com** adresinde, Cloudflare Worker `gastrocosmic-demo` olarak yayınlanır
(QR menü `/qrmenu/`, Bowl Bloom sitesi `/bowlbloom/`). Ayarlar `cloudflare/` klasöründe.

```sh
npm run yayinla
```

Komut iki uygulamayı derler, Cloudflare'e yükler ve canlı adresleri kontrol eder.
Hizmet sitesi (gastrocosmic.com) ayrı bir repodur ve GitHub'a gönderilince Cloudflare kendisi yayınlar.
