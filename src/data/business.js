/* ==========================================
   İŞLETME BİLGİLERİ VE MENÜ

   Sitedeki bütün yazılar, fiyatlar ve iletişim bilgileri burada.
   Başka bir işletmeye uyarlarken yalnızca bu dosyayı değiştirmen yeterli.

   "DEĞİŞTİR" yazan yerler örnek bilgidir.
   ========================================== */

// DEĞİŞTİR: İşletmenin adı ve iletişim bilgileri.
// phone ve whatsapp boş kalırsa ilgili butonlar görünmez.
// whatsapp: ülke koduyla, sadece rakam (905xxxxxxxxx).
export const business = {
  name: "Yeşil Kase",
  tagline: "Taze kaseler, tam istediğin gibi.",
  intro: "Günlük hazırlanan malzemelerle imza kaselerimizi dene ya da kendi kaseni adım adım oluştur.",
  address: "Örnek Mahallesi, Bahar Sokak No: 12, Kadıköy / İstanbul",
  mapsQuery: "Kadıköy İstanbul",
  phone: "",
  whatsapp: "",
  instagram: "",
  // Örnek olduğunu belli eden not. Gerçek işletmede boş bırak.
  demoNote: "Bu sayfa Bowl Bloom tarafından hazırlanmış örnek bir işletme sitesidir.",
};

// DEĞİŞTİR: Çalışma saatleri. days: 0 = Pazar, 1 = Pazartesi … 6 = Cumartesi.
export const hours = [
  { label: "Pazartesi – Cuma", days: [1, 2, 3, 4, 5], open: "10:00", close: "22:00" },
  { label: "Cumartesi – Pazar", days: [6, 0], open: "11:00", close: "23:00" },
];

// Etiketler menüde küçük rozet olarak görünür.
export const TAGS = {
  vegan: "Vegan",
  protein: "Yüksek protein",
  spicy: "Acı",
  sea: "Deniz ürünü",
};

// DEĞİŞTİR: Menü. image: public/assets/bowls/ içindeki dosyanın adı (-600/-1200 olmadan).
// preset: bowl builder'da bu kaseyi hazır açmak için (şu an builder'da yalnızca
// fresh-green, protein-boost ve color-pop var).
export const signatureBowls = [
  {
    id: "tokyo-poke",
    name: "Tokyo Poke",
    image: "tokyo-poke",
    description: "Pirinç, somon, avokado, edamame ve deniz yosunu.",
    price: 345,
    tags: ["sea"],
  },
  {
    id: "protein-boost",
    name: "Protein Boost",
    image: "protein-boost",
    description: "Kinoa, ızgara tavuk, kırmızı fasulye, brokoli, kabak, karamelize soğan ve avokado.",
    price: 335,
    tags: ["protein"],
    preset: "protein-boost",
  },
  {
    id: "teriyaki-glow",
    name: "Teriyaki Glow",
    image: "teriyaki-glow",
    description: "Teriyaki tavuk, brokoli, mantar ve pirinç.",
    price: 315,
    tags: ["protein"],
  },
  {
    id: "mediterranean-sun",
    name: "Mediterranean Sun",
    image: "mediterranean-sun",
    description: "Köfte, ızgara biber, kabak ve süzme yoğurt.",
    price: 325,
    tags: [],
  },
  {
    id: "tropical-shrimp",
    name: "Tropical Shrimp",
    image: "tropical-shrimp",
    description: "Karides, mango, avokado, pirinç ve limonlu ot sos.",
    price: 355,
    tags: ["sea"],
  },
  {
    id: "tex-mex-fiesta",
    name: "Tex-Mex Fiesta",
    image: "tex-mex-fiesta",
    description: "Pirinç, kırmızı fasulye, mısır, jalapeño, nacho cipsi ve avokado ezmesi.",
    price: 310,
    tags: ["spicy"],
  },
  {
    id: "vegan-fresh",
    name: "Vegan Fresh",
    image: "vegan-fresh",
    description: "Kinoa, falafel, nohut, avokado ve humus.",
    price: 285,
    tags: ["vegan"],
  },
  {
    id: "green-garden",
    name: "Green Garden",
    image: "green-garden",
    description: "Karışık yeşillik, ızgara kabak, brokoli, avokado ve tahin.",
    price: 275,
    tags: ["vegan"],
  },
];

// Ana sayfadaki "Favoriler" şeridinde görünecek kaseler.
export const favoriteIds = ["tokyo-poke", "protein-boost", "vegan-fresh", "tex-mex-fiesta"];

export const menuSections = [
  {
    id: "icecekler",
    title: "İçecekler",
    items: [
      { name: "Ev Yapımı Limonata", description: "Taze nane ile.", price: 85 },
      { name: "Soğuk Demleme Çay", description: "Şeftali ya da hibiskus.", price: 75 },
      { name: "Kombucha", description: "Zencefilli, günlük üretim.", price: 110 },
      { name: "Ayran", price: 45 },
      { name: "Su", price: 20 },
    ],
  },
  {
    id: "tatlilar",
    title: "Tatlılar",
    items: [
      { name: "Chia Puding", description: "Hindistan cevizi sütü ve mevsim meyveleri.", price: 120 },
      { name: "Granola Kase", description: "Süzme yoğurt, bal ve ev yapımı granola.", price: 140 },
    ],
  },
];

export const formatPrice = (value) => `${value.toLocaleString("tr-TR")} ₺`;
