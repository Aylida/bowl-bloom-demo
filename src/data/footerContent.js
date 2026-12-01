import { CONTACT } from "./siteContent";
import { legalLinks } from "./legalConfig";

// Gerçek adresler eklendiğinde footer otomatik olarak tıklanabilir bağlantılar gösterir.
// E-posta, telefon ve Instagram için mevcut ortak CONTACT kaydı kullanılır.
export const footerContent = {
  description: "Yemek markaları için yapay zekâ destekli görseller, interaktif menüler ve dijital sunum çözümleri.",
  links: [
    { label: "Hizmetlerimiz", href: "/hizmetler" },
    { label: "İnteraktif Menü", href: "/#interaktif-menu" },
    { label: "Paketler", href: "/#paketler" },
    { label: "Sık Sorulan Sorular", href: "/sss" },
    { label: "İletişim", href: "/#iletisim" },
  ],
  contact: {
    email: CONTACT.email,
    phone: CONTACT.phone,
    location: "", // Gerçek konum belirlendiğinde doldurun.
  },
  socials: [
    { label: "Instagram", icon: "instagram", url: CONTACT.instagramUrl },
    { label: "LinkedIn", icon: "linkedin", url: "" },
    { label: "YouTube", icon: "youtube", url: "" },
  ],
  legal: legalLinks,
};
