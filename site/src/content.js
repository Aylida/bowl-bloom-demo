// SİTE İÇERİĞİ — metinler, görseller ve bağlantılar burada.
// Şube ve iletişim bilgileri örnektir (kökteki src/corporate/content.js ile aynı).

// Görsel: { src: büyük, sm: telefon, alt }
const img = (name, alt) => ({ src: `/images/${name}.webp`, sm: `/images/${name}-sm.webp`, alt });
export const images = {
  counter: img("counter", "Bowl Bloom tezgâhı: yeşil fayanslı duvar önünde taze malzemelerle dolu vitrin"),
  drizzle: img("sauce-drizzle", "Kinoa, avokado ve ızgara tavuklu bowl'un üzerine sos dökülüyor"),
  prep: img("prep-board", "Kesme tahtasında doğranmış mor lahana, turp ve maydanoz"),
  line: img("ingredient-line", "Tezgâhta yan yana dizilmiş tabanlar, mezeler ve soslar"),
  bar: img("ingredient-bar", "Bakır lambalar altında malzeme barı ve kraft kaseler"),
  signature: img("signature-bowl", "Ceviz masada pirinç, yumurta, brokoli ve edamameli imza bowl"),
  plating: img("chef-plating", "Şef pas tezgâhında bowl'ları hazırlıyor"),
  pass: img("chef-pass", "Mutfakta bowl'lara son dokunuş"),
  falafel: img("falafel", "Bakır tavada kızaran falafeller"),
  wrapGrill: img("wrap-grill", "Izgara izli dürümler, ahşap tabakta"),
  wrapStack: img("wrap-stack", "Çıtır tavuklu dürümler üst üste"),
  wrapPacking: img("wrap-packing", "Dürüm sarılıyor, yanında Bowl Bloom kraft çantalar"),
  tea: img("iced-tea", "Limonlu buzlu çay bardağa dökülüyor"),
  drinks: img("drinks-trio", "Limonata, ayran ve orman meyveli smoothie"),
  bags: img("takeaway-bags", "Pas tezgâhında paket servise hazır Bowl Bloom çantaları"),
};

// Üst şeritteki hızlı gidiş sekmeleri
export const nav = [
  { href: "#hakkimizda", label: "Hakkımızda" },
  { href: "/menu", label: "Menü" },
  { href: "#subeler", label: "Şubeler" },
  { href: "#kurumsal", label: "Kurumsal" },
  { href: "#franchise", label: "Franchise" },
  { href: "#iletisim", label: "İletişim" },
];

export const hero = {
  eyebrow: "Bowl · Kahve · Kombucha",
  title: "Her gün taze. Tam senin tarzında.",
  text: "Sabah pişen tabanlar, ev yapımı mezeler ve özenle hazırlanan proteinler — tek kasede, senin seçimlerinle.",
};

export const story = {
  eyebrow: "Hakkımızda",
  lead: "Hızlı ve özenli. Bowl Bloom, iyi beslenmeyi gündelik bir alışkanlığa çevirmek için kuruldu.",
};

export const kitchen = {
  eyebrow: "Mutfağımız",
  title: "Her şey sabah, bu tezgâhta başlar.",
  paragraphs: [
    "Tabanlar her sabah pişirilir, sebzeler gün içinde birkaç kez taze doğranır. Mezelerimizi ve soslarımızı dışarıdan almayız; hepsi kendi mutfağımızda, küçük partiler hâlinde hazırlanır.",
    "Açık mutfağımızda bowl'unun hazırlanışını izleyebilirsin. Göreceğin şey basit: iyi malzeme, temiz işçilik.",
  ],
};

export const steps = {
  eyebrow: "Bowl'un katmanları",
  title: "Beş katman, senin seçimin.",
  items: [
    { n: "01", title: "Baz", text: "Kinoa, pirinç, soba eriştesi ya da yeşillikler. İstersen iki baz yarım yarım." },
    { n: "02", title: "Protein", text: "Izgara tavuk, somon, dana, falafel ya da tofu." },
    { n: "03", title: "Toppings", text: "Avokado, brokoli, közlenmiş sebzeler ve daha fazlası." },
    { n: "04", title: "Mezeler", text: "Ev yapımı mezelerden üçü; her zaman fiyata dahil." },
    { n: "05", title: "Soslar", text: "Tahin, teriyaki, limonlu ot sos. Ücretsiz." },
  ],
};

// Mutfak ile katmanlar arasında akan şerit
export const ticker = ["Kinoa", "Izgara somon", "Avokado", "Tahin", "Falafel", "Edamame", "Teriyaki", "Soba eriştesi", "Kombucha", "Közlenmiş biber"];

export const signature = {
  eyebrow: "İmza bowl",
  title: "Bloom Signature",
  text: "Kahverengi pirinç, glaze proteini, rafadan yumurta, buharda brokoli, edamame ve turşu kırmızı soğan. Susam ve ev yapımı sosla biter.",
  note: "Şefin önerisi",
};

export const gallery = {
  eyebrow: "Mutfaktan",
  title: "Bowl'un ötesinde.",
  text: "Dürümler, günlük falafel ve pas tezgâhından çıkan her şey aynı özenle hazırlanır.",
  // Sitenin başka bölümünde kullanılmayan fotoğraflar. pos: kırpılırken odaklanılan yer.
  items: [
    { image: "plating", caption: "Pas tezgâhı", pos: "45% center" },
    { image: "wrapGrill", caption: "Izgara dürüm", pos: "78% center" },
    { image: "falafel", caption: "Günlük falafel", pos: "72% center" },
    { image: "wrapStack", caption: "Çıtır tavuk dürüm", pos: "92% center" },
    { image: "pass", caption: "Son dokunuş", pos: "80% center" },
  ],
};

export const drinks = {
  eyebrow: "İçecekler",
  title: "Yanına ferah bir şey.",
  text: "Demleme buzlu çay, taze sıkım limonata, ev yapımı ayran ve meyveli smoothie'ler. Kahve ve kombucha her şubede.",
};

export const services = {
  eyebrow: "Kurumsal",
  title: "Ofisler ve etkinlikler için.",
  items: [
    { title: "Ofis öğle yemekleri", text: "Ekibiniz için düzenli öğle yemeği; toplu sipariş ve aylık faturalandırma." },
    { title: "Etkinlik & catering", text: "Lansman, toplantı ve davetler için bowl istasyonu ya da kutu menüler." },
    { title: "Toplantı kutuları", text: "Bowl, içecek ve atıştırmalıktan oluşan, kişiye özel etiketli kutular." },
  ],
};

export const franchise = {
  eyebrow: "Franchise",
  title: "Bowl Bloom'u şehrine taşı.",
  text: "Kurulumdan mutfak eğitimine, tedarikten açılış iletişimine kadar her adımda yanındayız. Kanıtlanmış bir menü ve sade bir operasyonla başlarsın.",
  points: [
    { value: "60–90 m²", label: "Önerilen alan" },
    { value: "8 hafta", label: "Kurulum ve eğitim" },
    { value: "Tek menü", label: "Kısa, öğrenmesi kolay" },
  ],
};

export const branches = [
  { name: "Kadıköy", address: "Örnek Mah. Bahariye Cad. No: 12, Kadıköy / İstanbul", hours: "Her gün 09:00 – 22:00" },
  { name: "Nişantaşı", address: "Örnek Mah. Abdi İpekçi Cad. No: 34, Şişli / İstanbul", hours: "Her gün 09:00 – 23:00" },
  { name: "Ankara Çankaya", address: "Örnek Mah. Tunalı Hilmi Cad. No: 56, Çankaya / Ankara", hours: "Her gün 10:00 – 22:00" },
];

export const contact = {
  email: "merhaba@bowlbloom.example",
  phone: "+90 (212) 000 00 00",
  instagram: "@bowlbloom",
};
