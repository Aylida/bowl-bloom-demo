/* ==========================================
   GASTRO COSMIC - SİTE İÇERİĞİ

   Sitedeki yazılar, fiyatlar ve iletişim bilgileri burada durur.
   Bir yazıyı değiştirmek için bileşen dosyalarına girmene gerek yok.

   "DEĞİŞTİR" yazan yerler senin dolduracağın kısımlardır.
   Köşeli parantezli her şey ([FİYAT] gibi) yayından önce doldurulmalıdır.
   ========================================== */

import { homeVisibility } from "./homeVisibility";

// DEĞİŞTİR: İletişim bilgileri.
// whatsapp alanına numarayı ülke koduyla, sadece rakam olarak yaz: 905xxxxxxxxx
// instagramUrl boş kaldığı sürece alt bilgideki Instagram simgesi tıklanmaz.
export const CONTACT = {
  whatsapp: "[WHATSAPP]",
  phone: "[TELEFON]",
  email: "gastrocosmicwork@gmail.com",
  instagramUrl: "https://www.instagram.com/gastrocosmic.co/",
};

// Numara girilene kadar WhatsApp butonu iletişim formuna götürür.
export const whatsappHref = /^\d{10,15}$/.test(CONTACT.whatsapp)
  ? `https://wa.me/${CONTACT.whatsapp}`
  : "#iletisim";

export const CTA_LABEL = "Ücretsiz Örnek Al";
export const DEMO_LABEL = "Canlı Demoyu Dene";

// Sayfadaki sırayla aynıdır: önce görsel hizmeti, sonra interaktif menü, en sonda ortak bölümler.
export const navLinks = [
  { label: "Hizmetlerimiz", href: "/hizmetler" },
  { label: "Örnekler", href: "#ornekler", visible: homeVisibility.portfolio },
  { label: "İnteraktif Menü", href: "#interaktif-menu" },
  { label: "Paketler", href: "#paketler" },
  { label: "SSS", href: "/sss", headerOnly: true },
  { label: "İletişim", href: "#iletisim" },
].filter((link) => link.visible !== false);

export const hero = {
  eyebrow: "RESTORAN VE KAFELER İÇİN",
  lines: ["Yapay zekayla", "gerçekçi"],
  accent: "yemek görselleri.",
  description:
    "İki hizmetimiz var: ürünleriniz için gerçekçi görseller ve müşterilerinizin kendi tabağını oluşturduğu interaktif menü.",
  // Hero'nun altındaki iki kart, sayfadaki iki hizmete götürür.
  categories: [
    { number: 1, title: "Yemek Görselleri", text: "Menü, sosyal medya ve reklam için gerçekçi görseller.", href: "#gorseller" },
    { number: 2, title: "İnteraktif Menü", text: "Müşteriniz tabağını görerek oluşturur.", href: "#interaktif-menu" },
  ],
};

export const audience = {
  eyebrow: "KİMLER İÇİN",
  title: "Yemek satan her işletme için",
  items: ["Restoran", "Kafe", "Paket servis", "Pastane", "Bowl ve salata dükkânı"],
};

// DEĞİŞTİR: Gerçek görseller hazır olunca before ve after yollarını değiştir,
// placeholder değerini false yap. Böylece "önce" görselindeki soluk filtre ve
// alttaki yer tutucu notu kalkar.
export const beforeAfter = {
  eyebrow: "YEMEK GÖRSELLERİ · ÖNCE / SONRA",
  title: "Aynı ürün, bambaşka bir görsel",
  text: "Çizgiyi sağa sola sürükleyerek farkı görün.",
  before: "/assets/portfolio/three-bowls-linen-1200.webp",
  after: "/assets/portfolio/three-bowls-linen-1200.webp",
  beforeLabel: "Önce: telefon fotoğrafı",
  afterLabel: "Sonra: Gastro Cosmic görseli",
  placeholder: true,
  placeholderNote: "Bu alandaki görseller yer tutucudur. Gerçek karşılaştırmalar eklenecek.",
};

// DEĞİŞTİR: Teslim ettiğin format ve boyutları kendi hizmetine göre düzenle.
export const services = {
  category: { number: 1, label: "Yemek Görselleri" },
  title: "Ürünleriniz için gerçekçi görseller",
  text: "Gönderdiğiniz fotoğraflardan menü, sosyal medya ve reklam görselleri hazırlıyoruz.",
  items: [
    {
      title: "Menü ve ürün görselleri",
      text: "Her ürününüz için temiz, iştah açıcı ve tutarlı görseller.",
      image: "/assets/portfolio/tokyo-poke-600.webp",
      alt: "Tepeden çekilmiş somonlu poke kasesi",
      deliver: [
        ["Format", "JPG, PNG"],
        ["Boyut", "Kare, 1600 piksel"],
        ["Kullanım", "Yemek uygulamaları, Google Haritalar, web menüsü"],
      ],
    },
    {
      title: "Sosyal medya konsept görselleri",
      text: "Ürününüzü bir ortamın ve hikâyenin içinde gösteren görseller.",
      image: "/assets/portfolio/desk-lunch-600.webp",
      alt: "Çalışma masasında bilgisayarın yanında duran salata kasesi",
      deliver: [
        ["Format", "JPG"],
        ["Boyut", "1:1, 4:5 ve 9:16"],
        ["Kullanım", "Instagram gönderi ve hikâyeleri"],
      ],
    },
    {
      title: "Reklam ve kampanya görselleri",
      text: "Dikkat çeken, üzerine kampanya yazısı eklenebilen görseller.",
      image: "/assets/portfolio/floating-terracotta-600.webp",
      alt: "Kiremit rengi zeminde kasenin üzerinde süzülen malzemeler",
      deliver: [
        ["Format", "JPG, PNG"],
        ["Boyut", "Kampanyanın ölçüsüne göre"],
        ["Kullanım", "Instagram reklamları, afiş, web banner"],
      ],
    },
  ],
};

export const demo = {
  category: { number: 2, label: "İnteraktif Menü" },
  title: "Müşterileriniz kendi tabağını görerek oluşturabilir",
  text: "Aşağıdaki canlı demo örnek bir bowl dükkânı için kuruldu. Malzemeler ve fiyatlar işletmenize göre değişir.",
};

export const inspiration = {
  eyebrow: "İNTERAKTİF MENÜ · HAZIR TABAKLAR",
  title: "Demoyu hazır bir tabakla deneyin",
  text: "Bir tabağa tıklayın, demoda açılsın.",
};

const portfolioItem = (slug, title, alt) => ({ slug, title, alt });

export const portfolio = {
  eyebrow: "YEMEK GÖRSELLERİ · ÖRNEKLER",
  title: "Ürettiğimiz görsellerden örnekler",
  // Müşteri işi sanılmasın diye her görselin altında görünür.
  caption: "Örnek çalışma",
  categories: [
    {
      id: "urun",
      label: "Ürün",
      items: [
        portfolioItem("tokyo-poke", "Tokyo Poke", "Somon, avokado ve edamameli poke kasesi"),
        portfolioItem("teriyaki-glow", "Teriyaki Glow", "Teriyaki tavuklu pirinç kasesi"),
        portfolioItem("mediterranean-sun", "Mediterranean Sun", "Köfteli ve ızgara sebzeli kase"),
        portfolioItem("vegan-fresh", "Vegan Fresh", "Falafel ve humuslu vegan kase"),
        portfolioItem("green-garden", "Green Garden", "Tahıl ve yeşilliklerle dolu kase"),
        portfolioItem("protein-boost", "Protein Boost", "Yumurtalı ve proteinli kase"),
        portfolioItem("tex-mex-fiesta", "Tex-Mex Fiesta", "Fasulye, mısır ve avokadolu kase"),
        portfolioItem("tropical-shrimp", "Tropical Shrimp", "Karidesli ve mangolu kase"),
      ],
    },
    {
      id: "konsept",
      label: "Konsept",
      items: [
        portfolioItem("bowl-dark-wood", "Koyu ahşap masa", "Koyu ahşap masada renkli salata kasesi"),
        portfolioItem("desk-lunch", "Masada öğle yemeği", "Çalışma masasında duran kase"),
        portfolioItem("chef-plating", "Şefin son dokunuşu", "Şefin kaseye son dokunuşu yaptığı an"),
        portfolioItem("three-bowls-linen", "Üç kase", "Keten örtülü masada üç kase"),
        portfolioItem("gastronom-flatlay", "Gastronom kapları", "Gastronom kaplarıyla çevrili kase"),
        portfolioItem("ingredients-flatlay", "Malzeme düzeni", "Tepeden görülen malzeme kapları ve kase"),
        portfolioItem("crispy-bowl-closeup", "Yakın plan", "Çıtır tavuklu kasenin yakın planı"),
      ],
    },
    {
      id: "reklam",
      label: "Reklam",
      items: [
        portfolioItem("floating-sage", "Süzülen malzemeler", "Adaçayı zeminde kaseye inen malzemeler"),
        portfolioItem("floating-terracotta", "Katman katman", "Kiremit zeminde katman katman malzemeler"),
      ],
    },
    {
      id: "paketleme",
      label: "Paketleme",
      items: [
        portfolioItem("takeaway-packaging", "Paket servis", "Bowl Bloom logolu kâğıt paketler ve kapaklı kase"),
      ],
    },
  ],
};

export const processSteps = {
  eyebrow: "YEMEK GÖRSELLERİ · NASIL ÇALIŞIYORUZ",
  title: "Dört adımda hazır",
  items: [
    { title: "Ürün fotoğraflarını gönder", text: "Telefonla çekilmiş fotoğraflar yeterli." },
    { title: "Tarzı birlikte seçelim", text: "Markanıza uyan ışığı, zemini ve havayı belirleyelim." },
    { title: "Görseller hazırlanır", text: "Ürünlerinizi yapay zekayla görsele dönüştürürüz." },
    { title: "Revize ve teslim", text: "İstediğiniz düzeltmeleri yapar, dosyaları teslim ederiz." },
  ],
};

// DEĞİŞTİR: Fiyatları price alanlarına yaz. "'den başlayan" yazısı otomatik eklenir.
export const packages = {
  eyebrow: "YEMEK GÖRSELLERİ · PAKETLER",
  title: "Görsel paketleri",
  priceSuffix: "'den başlayan",
  badge: "En çok tercih edilen",
  items: [
    {
      name: "Başlangıç",
      price: "[FİYAT]",
      text: "Menüsünü yenilemek isteyen işletmeler için.",
      features: ["Ürün görselleri", "Yemek uygulamalarına uygun kare boyut", "Google Haritalar ve web menüsü için dosyalar"],
    },
    {
      name: "Sosyal Medya",
      price: "[FİYAT]",
      text: "Instagram'da düzenli paylaşım yapanlar için.",
      featured: true,
      features: ["Ürün görselleri", "Konsept görseller", "Gönderi ve hikâye boyutları"],
    },
    {
      name: "Kampanya",
      price: "[FİYAT]",
      text: "Yeni ürün ve kampanya duyuranlar için.",
      features: ["Reklam görselleri", "Kampanya yazısına uygun alanlar", "Afiş ve web banner boyutları"],
    },
  ],
};

// DEĞİŞTİR: İnteraktif menünün teslimat bilgisi ve fiyatı.
export const interactiveOffer = {
  eyebrow: "İNTERAKTİF MENÜ · TESLİMAT VE FİYAT",
  title: "İşletmenize özel interaktif menü",
  name: "İnteraktif Menü",
  price: "[FİYAT]",
  text: "Müşterilerinizin kendi tabağını görerek oluşturduğu, işletmenize özel bir web menüsü.",
  deliver: [
    ["Format", "Web sitesi bağlantısı"],
    ["Boyut", "Telefon ve bilgisayara uyumlu"],
    ["Kullanım", "Web menüsü, QR menü, Instagram bağlantısı"],
  ],
};

// DEĞİŞTİR: Gerçek yorumlar gelince bu kartları güncelle. Sahte yorum yazma.
export const testimonials = {
  eyebrow: "MÜŞTERİ YORUMLARI",
  title: "Yorumlar burada yer alacak",
  badge: "Örnek",
  quote: "Müşteri yorumu buraya gelecek.",
  name: "Müşteri adı",
  business: "İşletme adı",
  count: 3,
};

// DEĞİŞTİR: Formun yanındaki maddeler müşteriye verdiğin sözlerdir.
export const contact = {
  eyebrow: "ÜCRETSİZ ÖRNEK",
  title: "Bir ürününüzü gönderin, farkı görün.",
  promises: ["24 saat içinde dönüş", "1 ürününüz için ücretsiz örnek görsel"],
  fields: {
    name: "Adınız",
    business: "İşletme adı",
    reach: "E-posta veya telefon",
    message: "Kısa mesaj (isteğe bağlı)",
  },
  notConnected: "Mesajınız gönderilemedi. Lütfen biraz sonra tekrar deneyin ya da bize e-postayla yazın:",
};

// DEĞİŞTİR: Sayfalar hazır olunca bağlantı olarak eklenecek isimler.

export const footer = {
  tagline: "Restoran ve kafeler için yapay zekayla yemek görselleri ve interaktif menü.",
  copyright: "© 2026 Gastro Cosmic. Tüm hakları saklıdır.",
};
