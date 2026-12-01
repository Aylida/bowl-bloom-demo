import { CONTACT } from "./siteContent";
import pageMetadata from "./pageMetadata.json";

export const legalPaths = {
  privacy: "/gizlilik-politikasi",
  notice: "/kvkk-aydinlatma-metni",
  cookies: "/cerez-politikasi",
  terms: "/kullanim-kosullari",
};

export const legalLinks = [legalPaths.notice, legalPaths.privacy, legalPaths.terms, legalPaths.cookies].map((href) => ({
  href,
  label: pageMetadata[href].label,
}));

// Şirketleşme veya rol değişikliği halinde yalnızca doğrulanmış bilgileri güncelleyin.
export const legalConfig = {
  draft: true,
  updatedAt: "2026-11-26",
  brand: pageMetadata.brand,
  email: CONTACT.email,
  operator: {
    legalName: "",
    address: "",
    mersis: "",
  },
  dataController: {
    names: [],
    representative: "",
    applicationAddress: "",
    kep: "",
    applicationEmail: "",
  },
  retentionPolicy: "",
  transferDetails: "",
  license: {
    channels: [
      "sosyal medya hesapları",
      "web siteleri",
      "dijital ve basılı menüleri",
      "reklamları",
      "yemek sipariş platformlarındaki mağaza ve ürün sayfaları",
    ],
    approvedTerms: "",
  },
};
