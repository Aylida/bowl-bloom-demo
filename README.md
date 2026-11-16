# Bowl Bloom Demo

Bowl Bloom için örnek restoran sitesi. Masadaki QR kodla telefondan açılır, bu yüzden önce mobil için tasarlandı.

## Bölümler

| Adres | Ne var |
| --- | --- |
| `/#menu` (varsayılan) | **QR Menü**: kategoriler, yapışkan kategori çubuğu, ₺ fiyatlar, sitenin QR kodu, fiyat geçerlilik tarihi |
| `/#bowl` | **Bowl Oluştur**: 8 adımlı oluşturucu ve sipariş özeti. Bowl görseli ve toplam fiyat her seçimde güncellenir |

Bowl adımları: Baz (fiyatı belirler) → 3 Meze (dahil) → Protein (+) → Extra (+) → Garnitür → Sos → Baharat → İçecek → Özet.

## Çalıştırma

```
npm install
npm run dev
```

- Bilgisayarda: `http://localhost:3002`
- Aynı Wi-Fi'deki telefonda: terminalde yazan `Network: http://192.168.x.x:3002`

Sayfadaki QR kod, localhost'tan açılsa bile bilgisayarın Wi-Fi adresini gösterir; telefonla okutunca site açılır.

## İçeriği değiştirme

Bütün isimler ve fiyatlar tek dosyada: **`src/data/menu.js`**.

- Fiyat geçerlilik tarihi: `PRICE_VALID_DATE`
- **Garnitür, sos ve baharat** listeleri menüde olmadığı için örnek seçeneklerle dolduruldu
  (`garnishes`, `sauces`, `spices`). Gerçek listeyle değiştirin.

Bowl görseli `src/components/BowlArt.jsx` içinde SVG olarak çizilir; resim dosyası gerekmez.

## Yayına alma (Vercel)

1. Vercel'de **Add New → Project** ile bu repoyu seç. Ayarlar otomatik gelir (Vite).
2. İstersen **Environment Variables** kısmına sitenin kalıcı adresini ekle:
   `VITE_SITE_URL = https://bowl-bloom-demo.vercel.app`
   Eklemezsen QR, sitenin açıldığı adresi kullanır.
