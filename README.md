# Bowl Bloom Demo — Yeşil Kase

Bowl Bloom'un işletmelere göstermek için hazırladığı örnek site. Bir bowl dükkânının
telefondan açılan sayfası: menü, masadaki QR kod ve kendi kaseni oluşturma.

## Sayfalar

| Adres | Ne var |
| --- | --- |
| `/` | Ana sayfa: açık/kapalı durumu, hızlı butonlar, favoriler, saatler, adres |
| `/menu` | İmza kaseler, içecekler, tatlılar |
| `/kase` | Bowl builder (gömülü) |
| `/qr` | **İşletme için:** masalara basılacak QR kartı. Menüde bağlantısı yok |
| `/?masa=5` | QR'dan gelen müşteri; üstte "Masa 5" görünür |

## Çalıştırma

```
npm install
npm run dev
```

Terminalde iki adres çıkar:

- `Local: http://localhost:3000` → bilgisayarda
- `Network: http://192.168.x.x:3000` → aynı Wi-Fi'deki telefonda

**Kase oluşturucu** ayrı bir projedir (`Desktop\bowl-builder`). `/kase` sayfasının
çalışması için onu da 3001 portunda başlat:

```
cd ..\bowl-builder
set PORT=3001 && npm start
```

## İçeriği değiştirme

Bütün yazılar, fiyatlar, saatler ve iletişim bilgileri tek dosyada:
**`src/data/business.js`**. Başka bir işletmeye uyarlarken yalnızca bu dosyayı ve
`public/assets/` içindeki görselleri değiştirmen yeterli.

## Yayına alma (Vercel)

1. Vercel'de **Add New → Project** ile bu repoyu seç. Ayarlar otomatik gelir (Vite).
2. Bowl builder'ı da yayına aldıysan **Environment Variables** kısmına ekle:
   `VITE_BUILDER_URL = https://bowl-builder-adresi.vercel.app`
3. Site `bowl-bloom-demo.vercel.app` gibi ücretsiz bir adreste açılır. Domain gerekmez.

`/qr` sayfası yayındaki adresi otomatik kullanır. Kartları yayına aldıktan sonra bas.
