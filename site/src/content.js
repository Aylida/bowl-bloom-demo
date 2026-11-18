// SİTE İÇERİĞİ — metinler, görseller ve bağlantılar burada.
// Şube ve iletişim bilgileri örnektir (kökteki src/corporate/content.js ile aynı).
import lqip from "./lqip";
import { bowlBases, bowlMezes, bowlProteins, bowlToppings } from "@app/data/bowlIngredients";

// Bowl oluşturucu QR menü uygulamasında (kök proje). Canlıda VITE_BUILDER_URL ile verilir;
// geliştirmede aynı bilgisayardaki 3003 portu kullanılır.
export const BUILDER_URL =
  import.meta.env.VITE_BUILDER_URL || `${window.location.protocol}//${window.location.hostname}:3003/bowl`;

// Görsel: { src: büyük, sm: telefon, alt, blur: yüklenirken görünen bulanık ön izleme }
const img = (name, alt) => ({ src: `/images/${name}.webp`, sm: `/images/${name}-sm.webp`, alt, blur: lqip[name] });

// Sitede kullanılan görseller (tamamı public/images içinde; kullanılmayanlar burada yok).
export const images = {
  counter: img("counter", "Bowl Bloom'un yeşil fayanslı açık mutfağı ve taze malzeme vitrini"),
  drizzle: img("sauce-drizzle", "Kinoa, avokado ve ızgara tavuklu bowl'un üzerine sos dökülüyor"),
  prep: img("prep-board", "Kesme tahtasında doğranmış mor lahana, turp, çeri domates ve maydanoz"),
  bar: img("ingredient-bar", "Çelik malzeme barında tabanlar, proteinler ve soslar; yanında kraft kaseler"),
  wrapPacking: img("wrap-packing", "Eldivenli eller dürüm sarıyor, yanında Bowl Bloom kraft çantalar"),
  bowlBrand: img("bowl-brand", "Ceviz masada tavuklu Bowl Bloom kasesi, etrafında avokado, humus ve limon"),
  signature: img("signature-bowl", "Ceviz masada pirinç, yumurta, brokoli ve edamameli imza bowl"),
  wrapFlat: img("wrap-flatlay", "Lavaş üzerinde dana şerit, közlenmiş sebze ve süzme yoğurt"),
  crispyWrap: img("crispy-wrap", "İkiye kesilmiş çıtır tavuklu dürüm, yakın çekim"),
  burrito: img("burrito-cut", "Izgara tavuk, siyah fasulye ve guacamoleli dürümün kesiti"),
  harbor: img("harbor-lunch", "Limanda taş bir duvarda oturup Bowl Bloom kasesinden yiyen biri"),
  bike: img("bike-tote", "Bisiklet sepetinde Bowl Bloom bez çanta ve fesleğen"),
  stack: img("bowl-stack", "Üst üste üç kapaklı Bowl Bloom kasesi"),
  tee: img("team-tee", "Sırtında Bowl Bloom yazan tişörtle önlüğünü bağlayan çalışan"),
  bag: img("kraft-bag", "Bowl Bloom etiketli kraft paket çanta, zeytin yeşili zeminde"),
  bags: img("takeaway-bags", "Pas tezgâhında paket servise hazır Bowl Bloom çantaları"),
  catering: img("catering-bowls", "Yeşil zeminde dizili, kapaklı Bowl Bloom kaseleri"),
  storefront: img("storefront", "Yeşil-krem çizgili tenteli Bowl Bloom dükkânı, kapı önünde saksılar"),
};

// Üst şeritteki hızlı gidiş sekmeleri
export const nav = [
  { href: "/menu", label: "Menü" },
  { href: "#mutfak", label: "Mutfak" },
  { href: "#subeler", label: "Şubeler" },
  { href: "#kurumsal", label: "Kurumsal" },
  { href: "#franchise", label: "Franchise" },
  { href: "#iletisim", label: "İletişim" },
];

// 1 · Giriş
export const hero = {
  eyebrow: "Bowl · Dürüm · Kahve",
  title: "Her sabah taze. Kase senin.",
  text: "Sabah pişen tabanlar, ev yapımı mezeler. Gerisini sen seç.",
};

// 2 · Marka cümlesi + menüden sayılar (sayılar QR menünün malzeme listesinden gelir)
export const brand = {
  eyebrow: "Bowl Bloom",
  statement: "Hızlı ve özenli. İyi beslenmeyi gündelik bir alışkanlığa çeviriyoruz: az ama iyi malzeme, her sabah yeniden.",
  stats: [
    { value: bowlBases.length, label: "baz" },
    { value: bowlProteins.length, label: "protein" },
    { value: bowlToppings.length, label: "ekstra malzeme" },
    { value: bowlMezes.length, label: "ev yapımı meze, fiyata dahil" },
  ],
};

// 3 · Mutfağımız
export const kitchen = {
  eyebrow: "Mutfağımız",
  title: "Her şey sabah, bu tezgâhta başlar.",
  paragraphs: [
    "Tabanlar her sabah pişirilir, sebzeler gün içinde birkaç kez taze doğranır. Mezelerimizi ve soslarımızı dışarıdan almayız; hepsi kendi mutfağımızda, küçük partiler hâlinde hazırlanır.",
    "Açık mutfağımızda bowl'unun hazırlanışını izleyebilirsin.",
  ],
  caption: "Sos, servisten hemen önce",
  smallCaption: "Gün içinde birkaç kez taze doğranır",
};

// 4 · Bowl'un katmanları (bowl oluşturucuya giriş)
export const steps = {
  eyebrow: "Bowl'un katmanları",
  title: "Beş katman, senin seçimin.",
  items: [
    { n: "01", title: "Baz", text: "Kinoa, pirinç, soba eriştesi ya da yeşillikler. İstersen iki baz yarım yarım." },
    { n: "02", title: "Protein", text: "Izgara tavuk, somon, dana, falafel ya da tofu." },
    { n: "03", title: "Ekstralar", text: "Avokado, brokoli, közlenmiş sebzeler ve daha fazlası." },
    { n: "04", title: "Mezeler", text: "Ev yapımı mezelerden üçü; her zaman fiyata dahil." },
    { n: "05", title: "Soslar", text: "Tahin, teriyaki, limonlu ot sos. Ücretsiz." },
  ],
  cta: "Kendi bowl'unu oluştur",
};

// 5 ve 10 · Tam ekran fotoğraf anları
export const moments = {
  packing: "Paket servise hazırlanan dürümler",
  catering: "Ofisler ve etkinlikler için hazırlanan kaseler",
};

// 6 · Sevilenler — malzemeler ve fiyatlar QR menüyle aynı listeden hesaplanır
// (kökteki src/data/bowlIngredients.js). Fiyat = baz + protein + ekstralar; mezeler ve sos dahil.
const pick = (list, id) => {
  const found = list.find((x) => x.id === id);
  if (!found) throw new Error(`Menüde bulunamadı: ${id}`);
  return found;
};
const bowl = (name, base, protein, extras, sauce) => {
  const parts = [pick(bowlBases, base), pick(bowlProteins, protein), ...extras.map((id) => pick(bowlToppings, id))];
  return { name, parts: [...parts.map((p) => p.name), sauce], price: parts.reduce((sum, p) => sum + p.price, 0) };
};
export const favorites = {
  eyebrow: "Sevilenler",
  title: "Nereden başlayacağını bilemeyenlere.",
  text: "Menüdeki malzemelerle kurulmuş dört öneri. Üç meze ve sos fiyata dahil.",
  caption: "Paket serviste de aynı kase",
  items: [
    bowl("Somon & Avokado", "quinoa", "salmon", ["avocado"], "Limonlu Ot Sos"),
    bowl("Soba Dana", "soba", "beef", ["broccoli", "caramelized-onions"], "Teriyaki"),
    bowl("Çıtır Tavuk", "rice", "crispy-chicken", ["baby-corn", "jalapeno"], "Acı Mayonez"),
    bowl("Yeşil Falafel", "mixed-greens", "falafel", ["sweet-potatoes", "radish"], "Tahin"),
  ],
};

// 7 · İmza bowl
export const signature = {
  eyebrow: "İmza bowl",
  title: "Bloom Signature",
  text: "Kahverengi pirinç, glaze proteini, rafadan yumurta, buharda brokoli, edamame ve turşu kırmızı soğan. Susam ve ev yapımı sosla biter.",
  note: "Şefin önerisi",
};

// 8 · Dürümler: 1 büyük + 2 küçük
export const wraps = {
  eyebrow: "Dürümler",
  title: "Bowl'un ötesinde.",
  text: "Aynı malzemeler, aynı özen; bu kez lavaşın içinde. Her dürüm siparişle sarılır.",
  big: { image: "wrapFlat", caption: "Dana şerit, közlenmiş sebze" },
  small: [
    { image: "crispyWrap", caption: "Çıtır tavuk dürüm" },
    { image: "burrito", caption: "Tex-Mex dürüm" },
  ],
};

// 9 · Şehirde: aynı yükseklikte, yavaşça akan fotoğraf şeridi
export const city = {
  eyebrow: "Şehirde",
  title: "Öğle arasında, sahilde, yolda.",
  text: "Kapağı kapalı, sosu yanında. Bowl Bloom nereye gidersen seninle.",
  items: [
    { image: "harbor", caption: "Sahilde öğle arası" },
    { image: "bike", caption: "Pazar sabahı" },
    { image: "stack", caption: "Ofise üç kase" },
    { image: "tee", caption: "Ekibimizden" },
    { image: "bag", caption: "Paket servis" },
    { image: "bags", caption: "Siparişler hazır" },
  ],
};

// 11a · Şubeler
export const branches = [
  { name: "Kadıköy", address: "Örnek Mah. Bahariye Cad. No: 12, Kadıköy / İstanbul", hours: "Her gün 09:00 – 22:00" },
  { name: "Nişantaşı", address: "Örnek Mah. Abdi İpekçi Cad. No: 34, Şişli / İstanbul", hours: "Her gün 09:00 – 23:00" },
  { name: "Ankara Çankaya", address: "Örnek Mah. Tunalı Hilmi Cad. No: 56, Çankaya / Ankara", hours: "Her gün 10:00 – 22:00" },
];

// 11b · Kurumsal
export const services = {
  eyebrow: "Kurumsal",
  title: "Ofisler ve etkinlikler için.",
  text: "Ekibinize düzenli öğle yemeğinden lansman ve davetlere kadar; menüyü birlikte kurar, zamanında teslim ederiz.",
  items: [
    { title: "Ofis öğle yemekleri", text: "Ekibiniz için düzenli öğle yemeği; toplu sipariş ve aylık faturalandırma." },
    { title: "Etkinlik & catering", text: "Lansman, toplantı ve davetler için bowl istasyonu ya da kutu menüler." },
    { title: "Toplantı kutuları", text: "Bowl, içecek ve atıştırmalıktan oluşan, kişiye özel etiketli kutular." },
  ],
};

// 11c · Franchise
export const franchise = {
  eyebrow: "Franchise",
  title: "Bowl Bloom'u şehrine taşı.",
  text: "Kurulumdan mutfak eğitimine, tedarikten açılış iletişimine kadar her adımda yanındayız. Kanıtlanmış bir menü ve sade bir operasyonla başlarsın.",
  caption: "Kadıköy şubesi",
  points: [
    { value: "60–90 m²", label: "Önerilen alan" },
    { value: "8 hafta", label: "Kurulum ve eğitim" },
    { value: "Tek menü", label: "Kısa, öğrenmesi kolay" },
  ],
};

export const contact = {
  email: "merhaba@bowlbloom.example",
  phone: "+90 (212) 000 00 00",
  instagram: "@bowlbloom",
};
