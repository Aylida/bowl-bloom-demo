// KURUMSAL SİTE İÇERİĞİ
// Metinler, şubeler ve iletişim bilgileri burada. Şube ve iletişim bilgileri örnektir.

import { bowlBases, bowlProteins, bowlToppings, bowlSauces } from "../data/bowlIngredients";

export const corporate = {
  nav: [
    { href: "#hakkimizda", label: "Hakkımızda" },
    { href: "#konsept", label: "Konsept" },
    { href: "#subeler", label: "Şubeler" },
    { href: "#kurumsal", label: "Kurumsal" },
    { href: "#iletisim", label: "İletişim" },
  ],

  hero: {
    eyebrow: "Bowl · Kahve · Kombucha",
    title: "Taze, dengeli ve tam senin tarzında.",
    text: "Bowl Bloom; her gün taze hazırlanan tabanları, ev yapımı mezeleri ve özenle pişirilen proteinleri tek kasede buluşturur.",
  },

  // Rakamlar menüden hesaplanır
  stats: [
    { value: bowlBases.length, label: "Taban seçeneği" },
    { value: bowlProteins.length, label: "Protein" },
    { value: bowlToppings.length, label: "Taze topping" },
    { value: bowlSauces.length, label: "Ev yapımı sos" },
  ],

  about: {
    eyebrow: "Hakkımızda",
    title: "Hızlı ama özensiz değil.",
    paragraphs: [
      "Bowl Bloom, öğle arasında da akşam yemeğinde de iyi beslenmeyi kolaylaştırmak için kuruldu. Mutfağımızda her sabah tabanlar pişirilir, sebzeler doğranır, mezeler ve soslar hazırlanır.",
      "Menümüzü kısa ve şeffaf tutarız: fiyatı taban ve protein belirler, üç meze her zaman dahildir. Masadaki QR ile menüye bakabilir ya da bowl'unu adım adım kendin oluşturabilirsin.",
    ],
  },

  concept: {
    eyebrow: "Konsept",
    title: "Üç adımda bowl'un hazır.",
    steps: [
      { n: "01", title: "Tabanını seç", text: "Kinoa, pirinç, soba eriştesi, yeşillikler ve daha fazlası." },
      { n: "02", title: "3 meze ekle", text: "Ev yapımı mezelerden üçünü seç; fiyata dahil." },
      { n: "03", title: "Proteinini belirle", text: "Somon, dana, tavuk, falafel ya da tofu. Dilersen extra ve sos ekle." },
    ],
  },

  values: [
    { title: "Her gün taze", text: "Tabanlar, mezeler ve soslar her sabah mutfağımızda hazırlanır." },
    { title: "Şeffaf fiyat", text: "Bowl fiyatını taban ve protein belirler; sürpriz ek ücret yoktur." },
    { title: "Herkese göre", text: "Vegan, vejetaryen ve yüksek proteinli seçenekler aynı menüde." },
  ],

  branches: [
    { name: "Kadıköy", address: "Örnek Mah. Bahariye Cad. No: 12, Kadıköy / İstanbul", hours: "Her gün 09:00 – 22:00" },
    { name: "Nişantaşı", address: "Örnek Mah. Abdi İpekçi Cad. No: 34, Şişli / İstanbul", hours: "Her gün 09:00 – 23:00" },
    { name: "Ankara Çankaya", address: "Örnek Mah. Tunalı Hilmi Cad. No: 56, Çankaya / Ankara", hours: "Her gün 10:00 – 22:00" },
  ],

  services: {
    eyebrow: "Kurumsal",
    title: "Ofisler ve etkinlikler için Bowl Bloom.",
    items: [
      { title: "Ofis siparişleri", text: "Ekibiniz için düzenli öğle yemeği; toplu sipariş ve aylık faturalandırma." },
      { title: "Etkinlik & catering", text: "Lansman, toplantı ve davetler için bowl istasyonu ya da kutu menüler." },
      { title: "Franchise", text: "Bowl Bloom'u kendi şehrinize taşımak için iş birliği başvurusu." },
    ],
  },

  contact: {
    eyebrow: "İletişim",
    title: "Bize ulaşın.",
    email: "merhaba@bowlbloom.example",
    phone: "+90 (212) 000 00 00",
    instagram: "@bowlbloom",
    topics: ["Genel", "Ofis siparişi", "Etkinlik & catering", "Franchise", "Basın"],
  },
};
