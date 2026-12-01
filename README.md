# Bowl Builder

Bowl Bloom kase kişiselleştirme programının bağımsız kopyası. Canlı adres: https://bowl.gastrocosmic.com

gastrocosmic.com/interaktif-menu sayfasının başlık menüsü olmadan hâli. Kaynak dosyalar HilalPolat/bowl-bloom deposundan kopyalandı; oradaki oluşturucu değişirse buraya yeniden kopyalanmalı.

Yayınlamak için: `npm run yayinla` (derler, Cloudflare Worker `gastrocosmic-bowl`'a yükler, canlı adresi kontrol eder).

## Çalıştırma

```
npm install
npm start
```

Üretim için `npm run build` komutu `build` klasörünü oluşturur. Bu klasör herhangi bir statik sunucuya yüklenebilir.

## Adresler

| Adres | Görünüm |
| --- | --- |
| `/` | Tam sayfa oluşturucu |
| `/?view=embed` | Dar alanlar ve iframe için mobil görünüm, altta toplam fiyat çubuğu |
| `/?preset=fresh-green` | Hazır kase yüklü açılır (`protein-boost`, `color-pop` da geçerli) |

İki parametre birlikte kullanılabilir: `/?view=embed&preset=color-pop`.

## Başka bir siteye ekleme

**iframe ile (en kolayı).** Programı yayınladıktan sonra:

```html
<iframe src="https://YAYIN-ADRESI/?view=embed" title="Kase oluşturucu" style="width:100%;height:800px;border:0"></iframe>
```

**React projesine bileşen olarak.** Şunları hedef projeye aynı göreli yapıyla kopyala:

- `src/components/BowlBuilder.js`, `BowlFinishScene.js`, `OrderReceipt.js`
- `src/components/animations/` ve `src/components/loading/`
- `src/data/` ve `src/assets/css/`
- `public/assets/` içeriği (görsel yolları `/assets/...` ile başlar)

`framer-motion` ve `react-icons` paketlerini kur, `index.css` içindeki `:root` renk değişkenlerini ve `public/index.html` içindeki Montserrat font satırlarını ekle. Sonra:

```jsx
import BowlBuilder from "./components/BowlBuilder";

<BowlBuilder onTotalChange={(total) => console.log(total)} />
```

Hazır kase için `resolveBowlPreset` (`src/data/bowlPresets.js`) sonucundaki `preset` değerini `preset` prop'una ver.

## Malzeme ve fiyatlar

Malzemeler, kategoriler ve fiyatlar `src/data/ingredients.js` dosyasındadır.
