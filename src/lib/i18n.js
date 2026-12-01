import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

// İki dil: Türkçe (varsayılan) ve İngilizce (QR ile gelen turistler için). Seçim sırası: adresteki ?lang=, sonra
// kaydedilmiş seçim, sonra tarayıcı dili (Türkçe değilse İngilizce). Ürün, kutu, sos ve kurdele adlarının İngilizcesi
// verinin içinde (nameEn, noteEn, labelEn, shortEn); arayüz metinleri aşağıdaki sözlükte.

const KEY = "bk-lang";
export const LANGS = ["tr", "en"];

const initialLang = () => {
  if (typeof window === "undefined") return "tr";
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (LANGS.includes(fromUrl)) return fromUrl;
  try {
    const saved = window.localStorage?.getItem(KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* gizli sekme vb. */ }
  return (navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en";
};

// React dışındaki yardımcılar (fiş metni, paylaşım) da güncel dili okuyabilsin.
let current = initialLang();
export const currentLang = () => current;

const DICT = {
  tr: {
    builder: "Pastane kutusu oluşturucu",
    add: "{name} ekle, {price}",
    inBox: ", kutuda {n} adet",
    soldOut: "Tükendi",
    soldOutNotice: "{name} bugün tükendi.",
    full: "Kutun dolu. Daha büyük bir kutu seçebilir ya da ürüne dokunup çıkarabilirsin.",
    added: "{name} kutuna eklendi · {price}",
    hasSauce: "Bu üründe zaten {sauce} var.",
    dragHint: "Sosu kutudaki bir ürünün üstüne sürükleyip bırak.",
    sauceHint: "Sosu bir ürünün üstüne sürükle",
    saucesGroup: "Soslar: kutudaki bir ürünün üstüne sürükle",
    sauceAria: "{name}, ürün başına {price}",
    sauceCount: ", {n} üründe",
    allHaveSauce: "Kutudaki tüm ürünlerde {sauce} var.",
    addFirst: "Önce vitrinden ürün ekle.",
    removeFirst: "{box} için önce {n} ürün çıkarmalısın.",
    empty: "Kutun boş. Vitrinden birkaç lezzet seç.",
    boxSize: "Kutu boyutu",
    closeBox: "Kutuyu Kapat",
    done: "Afiyet olsun! Kutun hazır.",
    receipt: "Fiş",
    edit: "Düzenle",
    close: "Kapat",
    newBox: "Yeni kutu",
    share: "Paylaş",
    linkCopied: "Bağlantı kopyalandı. İstediğin yere yapıştırabilirsin.",
    shareTitle: "Bakery Bloom kutum",
    shareText: "Bakery Bloom'da hazırladığım kutuya bak:",
    sharedLoaded: "Paylaşılan kutu yüklendi. Dilediğin gibi değiştirebilirsin.",
    sharedMissing: "Paylaşılan kutudaki bazı ürünler bugün yok, onlar çıkarıldı.",
    presetError: "Bu hazır kutu yüklenemedi. Kendi kutunu oluşturabilirsin.",
    lastBox: "Geçen kutunu tekrar hazırla",
    lastBoxSub: "{n} ürün · {price}",
    dismiss: "Gizle",
    finishing: "Son dokunuş",
    ribbonColor: "Kurdele rengi",
    noteCard: "Not kartı",
    optional: "(isteğe bağlı, +{price})",
    notePlaceholder: "Örn. İyi ki doğdun!",
    orderReceipt: "Sipariş fişi",
    receiptNo: "Fiş no {no}",
    thanks: "Teşekkürler, afiyet olsun!",
    removeItem: "{name} kutudan çıkar",
    tapToRemove: "{name} — çıkarmak için dokun",
    noteAria: "Not kartı",
    sound: "Ses ayarları",
    effects: "Efektler",
    music: "Müzik",
    musicGroup: "Arka plan müziği",
    noMusic: "Müzik yok",
    muteAll: "Tüm sesleri kapat",
    unmute: "Sesleri aç",
    language: "Dil",
    help: "Nasıl kullanılır?",
    loading: "Vitrin hazırlanıyor",
    introTitle: "Kutunu birlikte hazırlayalım",
    introSkip: "Geç",
    introNext: "İleri",
    introBack: "Geri",
    introStart: "Başlayalım",
    step1Title: "Vitrinden seç",
    step1: "Bir lezzete dokun, kutuna girsin. Aynı üründen birkaç tane alabilirsin.",
    step2Title: "Kutun burada",
    step2: "Kutudaki bir ürüne dokunursan çıkar. Alttan kutunun boyunu değiştirebilirsin.",
    step3Title: "Sos dök",
    step3: "Sos kabını kutudaki bir ürünün üstüne sürükle, sos yalnızca o ürüne dökülür.",
    step4Title: "Kurdeleyle kapat",
    step4: "Bitince kurdele rengini ve not kartını seç, kutunu kapat.",
    receiptTitle: "SİPARİŞ FİŞİ",
    receiptSummary: "Sipariş özeti",
    noBox: "Kutu seçilmedi",
    ribbonLine: "{name} kurdele",
    gift: "Hediye",
    total: "TOPLAM",
  },
  en: {
    builder: "Pastry box builder",
    add: "Add {name}, {price}",
    inBox: ", {n} in your box",
    soldOut: "Sold out",
    soldOutNotice: "{name} is sold out today.",
    full: "Your box is full. Pick a bigger box, or tap an item to take it out.",
    added: "{name} added to your box · {price}",
    hasSauce: "This item already has {sauce}.",
    dragHint: "Drag the sauce onto an item in your box.",
    sauceHint: "Drag a sauce onto an item",
    saucesGroup: "Sauces: drag onto an item in your box",
    sauceAria: "{name}, {price} per item",
    sauceCount: ", on {n} items",
    allHaveSauce: "Every item in your box already has {sauce}.",
    addFirst: "Add something from the display first.",
    removeFirst: "Take out {n} item(s) first to fit the {box}.",
    empty: "Your box is empty. Pick a few treats from the display.",
    boxSize: "Box size",
    closeBox: "Close the box",
    done: "Enjoy! Your box is ready.",
    receipt: "Receipt",
    edit: "Edit",
    close: "Close",
    newBox: "New box",
    share: "Share",
    linkCopied: "Link copied. Paste it anywhere you like.",
    shareTitle: "My Bakery Bloom box",
    shareText: "Take a look at the box I made at Bakery Bloom:",
    sharedLoaded: "Shared box loaded. Change it however you like.",
    sharedMissing: "Some items in the shared box aren't available today, so they were left out.",
    presetError: "This ready-made box couldn't be loaded. You can build your own.",
    lastBox: "Make your last box again",
    lastBoxSub: "{n} items · {price}",
    dismiss: "Hide",
    finishing: "Final touch",
    ribbonColor: "Ribbon colour",
    noteCard: "Note card",
    optional: "(optional, +{price})",
    notePlaceholder: "e.g. Happy birthday!",
    orderReceipt: "Order receipt",
    receiptNo: "No. {no}",
    thanks: "Thank you, enjoy!",
    removeItem: "Remove {name} from the box",
    tapToRemove: "{name} — tap to remove",
    noteAria: "Note card",
    sound: "Sound settings",
    effects: "Effects",
    music: "Music",
    musicGroup: "Background music",
    noMusic: "No music",
    muteAll: "Mute all sounds",
    unmute: "Turn sound on",
    language: "Language",
    help: "How it works",
    loading: "Setting up the display",
    introTitle: "Let's build your box",
    introSkip: "Skip",
    introNext: "Next",
    introBack: "Back",
    introStart: "Let's go",
    step1Title: "Pick from the display",
    step1: "Tap a treat to put it in your box. You can take more than one of each.",
    step2Title: "This is your box",
    step2: "Tap an item in the box to take it out. Change the box size at the bottom.",
    step3Title: "Add a sauce",
    step3: "Drag a sauce jug onto an item in your box; the sauce goes on that item only.",
    step4Title: "Tie it with a ribbon",
    step4: "When you're done, choose a ribbon and a note card, then close your box.",
    receiptTitle: "ORDER RECEIPT",
    receiptSummary: "Order summary",
    noBox: "No box selected",
    ribbonLine: "{name} ribbon",
    gift: "Free",
    total: "TOTAL",
  },
};

export function translate(lang, key, vars) {
  const text = DICT[lang]?.[key] ?? DICT.tr[key] ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? "")) : text;
}
export const t = (key, vars) => translate(current, key, vars);
// Verideki adlar: İngilizcede xEn alanı varsa o, yoksa Türkçesi.
export const tr = (obj, field = "name") => (obj ? (current === "en" && obj[`${field}En`]) || obj[field] : "");

const LangContext = createContext({ lang: current, setLang: () => {} });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(current);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const value = useMemo(() => ({
    lang,
    setLang: (next) => {
      current = next;
      try { window.localStorage?.setItem(KEY, next); } catch { /* gizli sekme vb. */ }
      setLangState(next);
    },
  }), [lang]);
  return React.createElement(LangContext.Provider, { value }, children);
}

// Bileşenler dil değişince yeniden çizilsin diye bağlamı okur; t ve tr güncel dili kullanır.
export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  return { lang, setLang, t: (key, vars) => translate(lang, key, vars), tr };
}
