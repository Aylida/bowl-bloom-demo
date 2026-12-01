import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiEdit2, FiFileText, FiHelpCircle, FiMusic, FiRefreshCw, FiRotateCcw, FiShare2, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import BakeryBox from "./BakeryBox";
import IntroGuide, { introSeen } from "./IntroGuide";
import OrderReceipt from "./OrderReceipt";
import PastryArt from "./PastryArt";
import { boxById, boxSizes, calculateTotal, extraById, extras, formatPrice, GIFT_NOTE_LIMIT, GIFT_NOTE_PRICE, productById, products, ribbons, scene } from "../data/products";
import { effectsVolume, playAdd, playCoin, playPrint, playRemove, playSauce, setEffectsVolume, setSoundOn, soundOn } from "../lib/sounds";
import { musicChoice, musicVolume, setMusicChoice, setMusicVolume, startMusic, stopMusic, tracks } from "../lib/music";
import { useLang } from "../lib/i18n";
import { loadLastBox, saveLastBox, shareUrl } from "../lib/shareBox";
import "../assets/css/bakery-builder.css";

// Tek sahne: arkada cam vitrin (ürünler tabaklarda, etiketli), önde açık kutu, solda kasa (toplam fiyat),
// sağda ekstra kapları, altta boyut + sayaç + kapatma çubuğu. Tüm konumlar sahnenin yüzdesi olarak verilir;
// sahne arka plan görselinin en/boy oranını korur ve yazılar sahne genişliğine (cqw) göre ölçeklenir.

// İki sahne düzeni: geniş ekranda yatay sahne, telefonda dikey sahne (yana kaydırma yok). Değerler arka plan
// görsellerinden ölçüldü, sahnenin yüzdesi. shelves: ürünlerin tabana oturduğu yükseklik, rafın yatay aralığı
// ve raftaki ürün sayısı; cm: 1 cm ürün = sahne genişliğinin yüzde kaçı; plate: tabak genişliği (cqw);
// boxWidth/boxBottom: kutunun genişliği ve tabanı, boxX: kutunun yatay ortası.
const LAYOUTS = {
  wide: {
    bg: "/assets/scene/bg.webp", aspect: scene.bg, cm: 0.72, plate: 7.5, compact: true, boxX: { kucuk: 50, orta: 50, buyuk: 50 },
    // Görselin tamamı sahne, her yana kenarından uzatılmış (prepare_images.py BG_PAD = 0.35, 0.4).
    frame: { left: -35, top: -40, width: 170, height: 180 },
    // Geniş cam vitrin ayrı görsel (vitrin.webp, oranı 3.026): genişlik %88 → yükseklik %52.1; arka plandaki ceviz
    // tezgâhın (lambri, üstü %63.5) üstüne oturur. Rafta ve tabanda 9'ar tabak var; ürünler ortadaki 7 tabağa konur
    // (tabak konumları görselden ölçüldü), her tabakta ikişer; uçtaki tabaklar boş kalır. compact: dar etiketler.
    counter: { left: 6, top: 11.4, width: 88 },
    shelves: [
      { y: 30.6, x0: 21.65, x1: 78.15, count: 7, ownPlates: true },
      { y: 47.3, x0: 20.6, x1: 79.2, count: 7, ownPlates: true },
    ],
    boxWidth: { kucuk: 20, orta: 27, buyuk: 24.5 }, boxBottom: { kucuk: 90.5, orta: 90.5, buyuk: 90.5 },
  },
  phone: {
    bg: "/assets/scene/bg-mobile.webp", aspect: scene.bgMobile,
    // Dikey görsel her yana kenarından uzatılmış (prepare_images.py BG_PAD = 0.35, 0.4).
    frame: { left: -35, top: -40, width: 170, height: 180 }, cm: 1.55, plate: 13.6, boxX: { kucuk: 73, orta: 67.5, buyuk: 70 }, // kutu sağda, solda kasa
    shelves: [{ y: 36.4, x0: 12.5, x1: 87.5, count: 5 }, { y: 45.1, x0: 12.5, x1: 87.5, count: 5 }, { y: 53.9, x0: 16, x1: 84, count: 4 }],
    boxWidth: { kucuk: 46, orta: 60, buyuk: 55 }, boxBottom: { kucuk: 84.5, orta: 84.5, buyuk: 84.5 },
  },
};
const PHONE_QUERY = "(max-width: 700px)";
const usePhone = () => {
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(PHONE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(PHONE_QUERY);
    if (!mq) return undefined;
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return phone;
};
// Vitrinde tabakta daha büyük ya da küçük durması gereken ürünler (kutudaki boyutu etkilemez).
const SHELF_SCALE = { brownie: 1.3, kruvasan: 0.8, "san-sebastian": 0.85 };

let uidCounter = 0;
const nextUid = () => `item-${(uidCounter += 1)}`;
// slot: ürünün kutudaki sabit yeri. Bir ürün çıkınca diğerleri yerinde kalır; boşalan yere sonraki ürün girer.
// Girdi: ürün kimlikleri ya da { productId, sauces } (paylaşılan / önceki kutu).
const toEntries = (list) => list.map((item, slot) => (typeof item === "string"
  ? { uid: nextUid(), productId: item, slot, from: null }
  : { uid: nextUid(), productId: item.productId, sauces: item.sauces?.length ? [...item.sauces] : undefined, slot, from: null }));
const freeSlot = (entries) => {
  const used = new Set(entries.map((entry) => entry.slot));
  let slot = 0;
  while (used.has(slot)) slot += 1;
  return slot;
};
// Kutu küçülürse yerler baştan, boşluksuz dağıtılır.
const compactSlots = (entries) => [...entries].sort((a, b) => a.slot - b.slot).map((entry, slot) => ({ ...entry, slot }));

// Ürünleri raflara her rafın count değeri kadar sırayla böler; fazlası son rafa.
const shelfRowsFor = (shelves) => {
  const rows = [];
  let start = 0;
  shelves.forEach((shelf, r) => {
    const end = r === shelves.length - 1 ? products.length : start + shelf.count;
    rows.push(products.slice(start, end));
    start = end;
  });
  return rows;
};
const SHELF_ROWS = { wide: shelfRowsFor(LAYOUTS.wide.shelves), phone: shelfRowsFor(LAYOUTS.phone.shelves) };

function ShelfItem({ product, x, y, row, count, onAdd, full, cm, plate }) { // plate: tabak genişliği; 0 = vitrinin kendi tabağı var
  const { t, tr } = useLang();
  const width = product.sizeCm * cm * (SHELF_SCALE[product.id] ?? 1);
  const soldOut = product.available === false;
  return (
    <button type="button" className={`bk-shelf-item${count ? " is-picked" : ""}${soldOut ? " is-sold-out" : ""}`} style={{ left: `${x}%`, top: `${y}%`, zIndex: 12 - row }}
      onClick={(event) => onAdd(product, event)} aria-disabled={full || soldOut}
      aria-label={soldOut ? `${tr(product)}, ${t("soldOut")}` : `${t("add", { name: tr(product), price: formatPrice(product.price) })}${count ? t("inBox", { n: count }) : ""}`}>
      {plate > 0 && <img className="bk-plate" src="/assets/scene/tabak.webp" alt="" draggable="false" style={{ width: `${plate}cqw` }} />}
      {/* Tabakta iki tane: arkadaki biraz solda ve geride, öndeki sağda ve onun üstünde. */}
      <span className="bk-shelf-art is-back" style={{ width: `${width * 0.8}cqw`, aspectRatio: product.aspect, "--dx": `${-width * 0.15}cqw` }}><PastryArt product={product} /></span>
      <span className="bk-shelf-art is-front" style={{ width: `${width * 0.84}cqw`, aspectRatio: product.aspect, "--dx": `${width * 0.13}cqw` }}><PastryArt product={product} /></span>
      <span className="bk-tag"><strong>{tr(product)}</strong><span>{soldOut ? t("soldOut") : formatPrice(product.price)}</span></span>
      {soldOut && <span className="bk-sold-out" aria-hidden="true">{t("soldOut")}</span>}
      {count > 0 && <span className="bk-count" aria-hidden="true">{count}</span>}
    </button>
  );
}

// Kasa: toplam artınca yukarıdan küçük altın paralar dönerek düşer ve fiyat göstergesinin arkasından kasaya girer;
// her biri girerken çınlar. Fiyat eski değerden yeniye sayar. Azalınca yalnızca geri sayar.
// Hareket azaltma tercihinde para düşmez, fiyat doğrudan değişir (tek çınlama yine çalar).
let coinBurst = 0;
const COIN_FALL = 0.62; // saniye
function PriceRegister({ total, printing }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(total);
  const [coins, setCoins] = useState([]);
  const prev = useRef(total);
  useEffect(() => {
    const from = prev.current;
    prev.current = total;
    if (from === total) return undefined;
    if (total > from) {
      if (reduced) playCoin();
      else {
        const count = Math.min(6, 2 + Math.round((total - from) / 30));
        const burst = (coinBurst += 1);
        const fresh = Array.from({ length: count }, (_, i) => ({
          id: `${burst}-${i}`,
          x: (Math.random() - 0.5) * 520, // başlangıçta yana açıklık (paranın boyuna göre yüzde)
          spin: 2 + Math.floor(Math.random() * 3),
          delay: i * 0.09,
        }));
        fresh.forEach((coin) => playCoin(coin.delay + COIN_FALL * 0.85));
        setCoins((current) => [...current, ...fresh]);
        // Paralar düşüşünü tamamlasın diye bu zamanlayıcı fiyat yeniden değişince iptal edilmez.
        setTimeout(() => setCoins((current) => current.filter((coin) => !fresh.includes(coin))), (COIN_FALL + count * 0.09) * 1000 + 200);
      }
    }
    if (reduced) { setShown(total); return undefined; }
    // Artışta sayaç ilk para kasaya girdiğinde başlar.
    const start = performance.now() + (total > from ? COIN_FALL * 850 : 0);
    const duration = 550;
    let frame;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - (1 - t) ** 3;
      setShown(Math.round(from + (total - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [total, reduced]);

  return (
    <div className="bk-register">
      {/* Paralar kasa görselinin ve fiyat göstergesinin arkasında: düşerken göstergenin arkasına girip kaybolurlar. */}
      <span className="bk-coins" aria-hidden="true">
        {coins.map((coin) => (
          <motion.span key={coin.id} className="bk-coin"
            initial={{ x: `${coin.x}%`, y: "-900%", rotateY: 0, opacity: 0 }}
            animate={{ x: "0%", y: "160%", rotateY: 360 * coin.spin, opacity: [0, 1, 1] }}
            transition={{ duration: COIN_FALL, delay: coin.delay, ease: [0.5, 0, 0.9, 0.6], opacity: { duration: COIN_FALL, delay: coin.delay, times: [0, 0.15, 1] } }}>
            ₺
          </motion.span>
        ))}
      </span>
      {/* Kutu kapanınca kasanın üstünden fiş çıkar (kasanın arkasından yukarı doğru uzar). */}
      <AnimatePresence>
        {printing && (
          <motion.span key="print" className="bk-print" aria-hidden="true"
            initial={{ height: "0%" }} animate={{ height: "62%" }} exit={{ opacity: 0, y: "-30%", rotate: -6, transition: { duration: 0.25 } }}
            transition={{ duration: PRINT_TIME, ease: "linear" }} />
        )}
      </AnimatePresence>
      <img src="/assets/scene/kasa.webp" alt="" draggable="false" />
      <motion.p key={total} className="bk-price-plaque" aria-live="polite" aria-label={formatPrice(total)}
        initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14, delay: total > 0 && !reduced ? COIN_FALL * 0.8 : 0 }}>
        {formatPrice(shown)}
      </motion.p>
    </div>
  );
}

// Bitiş: kutu kapanıp kapak oturunca kasa fişi basar (PRINT_TIME), fiş koparılıp ekranın ortasına gelir.
const PRINT_DELAY = 0.9;
const PRINT_TIME = 1.3;

// Ekranın ortasındaki fiş: marka, tarih ve fiş numarası, sipariş satırları, toplam, teşekkür ve barkod.
// Bitişte sağda parlayan kutunun çevresindeki yıldızlar: konum (%), boyut (px) ve gecikme (s).
const SPARKLES = [[3, 14, 34, 0], [94, 6, 26, 0.5], [99, 64, 36, 1.1], [6, 86, 24, 0.8], [54, -5, 28, 1.4], [72, 104, 24, 0.3], [-4, 46, 20, 1.7], [30, 102, 18, 1.2], [86, 32, 16, 0.9], [40, 20, 14, 0.6], [64, 72, 16, 1.5]];

function FinalReceipt({ box, entries, items, extras: sauceList, ribbon, note, total, onClose, onRestart, onEdit, onShare, boxScale }) {
  const reduced = useReducedMotion();
  const { t, lang } = useLang();
  const locale = lang === "en" ? "en-GB" : "tr-TR";
  const [stamp] = useState(() => {
    const now = new Date();
    return {
      date: now.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" }),
      time: now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }),
      no: String(1000 + Math.floor(Math.random() * 9000)),
    };
  });
  return (
    <motion.div className="bk-final" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="bk-final-paper" role="dialog" aria-modal="true" aria-label={t("orderReceipt")} onClick={(event) => event.stopPropagation()}
        initial={reduced ? false : { x: "-18vw", y: "26vh", scale: 0.25, rotate: -14, opacity: 0 }}
        animate={{ x: 0, y: 0, scale: 1, rotate: -1.5, opacity: 1 }}
        exit={{ y: 40, opacity: 0, transition: { duration: 0.2 } }}
        transition={{ type: "spring", stiffness: 120, damping: 16 }}>
        <p className="bk-final-brand">Bakery Bloom</p>
        <p className="bk-final-meta"><span>{stamp.date} {stamp.time}</span><span>{t("receiptNo", { no: stamp.no })}</span></p>
        <OrderReceipt box={box} items={items} extras={sauceList} ribbon={ribbon} note={note} total={total} />
        <p className="bk-final-thanks">{t("thanks")}</p>
        <span className="bk-final-barcode" aria-hidden="true" />
      </motion.div>
      {/* Sağda: kapanmış, kurdeleli kutu; arkasında sıcak bir ışık, çevresinde yanıp sönen yıldızlar, üstünden geçen parıltı. */}
      <motion.div className="bk-final-box" style={{ "--k": boxScale }} onClick={(event) => event.stopPropagation()}
        initial={reduced ? false : { opacity: 0, scale: 0.7, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: reduced ? 0 : 0.25, type: "spring", stiffness: 110, damping: 15 }}>
        <span className="bk-final-glow" aria-hidden="true" />
        <BakeryBox box={box} items={entries} ribbon={ribbon} note={note} closed onRemove={() => {}} targetUid={null} />
        <span className="bk-final-shine" aria-hidden="true" />
        {!reduced && SPARKLES.map(([x, y, size, delay]) => (
          <span key={`${x}-${y}`} className="bk-sparkle" aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${delay}s` }} />
        ))}
      </motion.div>
      <motion.div className="bk-final-actions" onClick={(event) => event.stopPropagation()}
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 0.45 }}>
        <button type="button" className="bk-bar-ghost" onClick={onEdit}><FiEdit2 aria-hidden="true" /> {t("edit")}</button>
        <button type="button" className="bk-bar-ghost" onClick={onShare}><FiShare2 aria-hidden="true" /> {t("share")}</button>
        <button type="button" className="bk-bar-ghost" onClick={onClose}><FiX aria-hidden="true" /> {t("close")}</button>
        <button type="button" className="bk-bar-cta" onClick={onRestart}><FiRefreshCw aria-hidden="true" /> {t("newBox")}</button>
      </motion.div>
    </motion.div>
  );
}

export default function BakeryBuilder({ preset = null, onTotalChange }) {
  const { t, tr, lang, setLang } = useLang();
  const [boxId, setBoxId] = useState(preset?.boxId || "orta");
  const [entries, setEntries] = useState(() => toEntries(preset?.entries || preset?.items || []));
  // İlk açılış rehberi (bir kez) ve önceki kutu önerisi (adresten kutu gelmediyse, bu cihazda kapatılmış bir kutu varsa).
  const [intro, setIntro] = useState(() => !introSeen());
  const [lastBox, setLastBox] = useState(() => (preset ? null : loadLastBox()));
  // Sürüklenen sos kabı: kimliği, imleç konumu ve altındaki ürün (uid).
  const [drag, setDrag] = useState(null);
  const dragStart = useRef(null);
  const [ribbonId, setRibbonId] = useState(preset?.ribbonId || ribbons[0].id);
  const [note, setNote] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [closed, setClosed] = useState(false);
  // Bitiş sırası: idle → print (kasa fiş basar) → show (fiş ortada) → done (kapatıldı, "Fiş" ile yeniden açılır).
  const [finale, setFinale] = useState("idle");
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (!closed) { setFinale("idle"); return undefined; }
    if (reducedMotion) { setFinale("show"); return undefined; }
    const timers = [
      setTimeout(() => { setFinale("print"); playPrint(PRINT_TIME); }, PRINT_DELAY * 1000),
      setTimeout(() => setFinale("show"), (PRINT_DELAY + PRINT_TIME + 0.25) * 1000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [closed, reducedMotion]);
  const [notice, setNotice] = useState(() => (preset?.shared ? t(preset.missing ? "sharedMissing" : "sharedLoaded") : ""));
  const [sound, setSound] = useState(soundOn);
  const toggleSound = () => { setSoundOn(!sound); setSound(!sound); };
  // Arka plan müziği: seçili parça (ya da "off"). Tarayıcı izin vermeden çalamaz; ilk dokunuşta başlar.
  // Ses düğmesi kapalıyken müzik de susar.
  const [music, setMusic] = useState(musicChoice);
  const [musicMenu, setMusicMenu] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    if (unlocked) return undefined;
    const unlock = () => setUnlocked(true);
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => { window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
  }, [unlocked]);
  useEffect(() => {
    if (unlocked && sound && music !== "off") startMusic(music);
    else stopMusic();
  }, [unlocked, sound, music]);
  useEffect(() => () => stopMusic(), []);
  const chooseMusic = (id) => { setMusic(id); setMusicChoice(id); if (id !== "off" && !sound) { setSoundOn(true); setSound(true); } };
  const [fxVol, setFxVol] = useState(effectsVolume);
  const [musVol, setMusVol] = useState(musicVolume);
  const changeFx = (v) => { setFxVol(v); setEffectsVolume(v); };
  const changeMusic = (v) => { setMusVol(v); setMusicVolume(v); };
  // Panel dışına tıklanınca kapanır.
  const audioRef = useRef(null);
  useEffect(() => {
    if (!musicMenu) return undefined;
    const close = (event) => { if (audioRef.current && !audioRef.current.contains(event.target)) setMusicMenu(false); };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [musicMenu]);
  const scrollRef = useRef(null);
  const phone = usePhone();
  const layout = LAYOUTS[phone ? "phone" : "wide"];
  const shelfRows = SHELF_ROWS[phone ? "phone" : "wide"];
  // Sürükleme dinleyicileri bir kez kurulur; en güncel ürün listesini buradan okurlar.
  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  const box = boxById[boxId];
  const ribbon = ribbons.find((item) => item.id === ribbonId);
  const items = useMemo(() => entries.map((entry) => entry.productId), [entries]);
  // Her ürünün kendi sosları var; sos her döküldüğü ürün için ayrı ücretlendirilir.
  const sauceIds = useMemo(() => entries.flatMap((entry) => entry.sauces || []), [entries]);
  const total = calculateTotal({ boxId, items, extras: sauceIds, note });
  const full = entries.length >= box.capacity;

  useEffect(() => { onTotalChange?.(total); }, [total, onTotalChange]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), Math.max(2600, notice.length * 55)); // uzun mesaj daha uzun kalır
    return () => clearTimeout(timer);
  }, [notice]);
  // Dar ekranda sahne yatay kayar; açılışta kutunun olduğu ortaya kaydır.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  const addProduct = (product, event) => {
    if (closed) return;
    if (product.available === false) { setNotice(t("soldOutNotice", { name: tr(product) })); return; }
    if (full) { setNotice(t("full")); return; }
    const rect = event?.currentTarget?.querySelector(".bk-shelf-art.is-front")?.getBoundingClientRect();
    const from = rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
    playAdd();
    setEntries((current) => [...current, { uid: nextUid(), productId: product.id, slot: freeSlot(current), from }]);
    if (phone) setNotice(t("added", { name: tr(product), price: formatPrice(product.price) }));
    setLastBox(null);
  };
  const removeEntry = (uid) => { playRemove(); setEntries((current) => current.filter((entry) => entry.uid !== uid)); };

  const applySauce = (uid, sauceId) => {
    const entry = entriesRef.current.find((item) => item.uid === uid);
    if (!entry) return;
    if ((entry.sauces || []).includes(sauceId)) { setNotice(t("hasSauce", { sauce: tr(extraById[sauceId], "short").toLocaleLowerCase(lang === "en" ? "en" : "tr-TR") })); return; }
    playSauce();
    setEntries((current) => current.map((item) => (item.uid === uid && !(item.sauces || []).includes(sauceId) ? { ...item, sauces: [...(item.sauces || []), sauceId] } : item)));
  };

  // Sos kabı sürüklenip kutudaki bir ürünün üstüne bırakılır; sos yalnızca o ürüne dökülür.
  const startDrag = (extra, event) => {
    if (closed || event.button > 0) return;
    event.preventDefault();
    dragStart.current = { id: extra.id, x: event.clientX, y: event.clientY, moved: false, touch: event.pointerType !== "mouse" };
    setDrag({ id: extra.id, x: event.clientX, y: event.clientY, target: null });
  };
  const dragging = Boolean(drag);
  useEffect(() => {
    if (!dragging) return undefined;
    // Dokunmatikte parmak hedefi kapatır: kap ve döküm noktası parmağın biraz üstünde tutulur.
    // Hedef alanı ürünün ortasıdır (kenarlardan %18 içeride): ürünler hücrelerinden hafifçe taşıp komşusuna bindiği
    // için kenarda iki ürün yarışmasın. Alanların içindeyse ortasına en yakın ürün seçilir; hiçbirinin içinde değilse
    // yalnızca parmakta küçük bir payla en yakın ürün alınır (farede pay yok).
    const LIFT = 56;
    const INNER = 0.18;
    const pointOf = (event) => {
      const touch = dragStart.current?.touch;
      return { x: event.clientX, y: event.clientY - (touch ? LIFT : 0), reach: touch ? 24 : 0 };
    };
    const targetAt = ({ x, y, reach }) => {
      let best = null;
      let bestScore = Infinity;
      document.querySelectorAll(".bk-slot-item[data-uid]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const left = r.left + r.width * INNER;
        const right = r.right - r.width * INNER;
        const top = r.top + r.height * INNER;
        const bottom = r.bottom - r.height * INNER;
        const outside = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
        if (outside > reach) return;
        // İçerideyse ortaya uzaklık (ürün boyuna oranla), dışarıdaysa her zaman içeridekilerden sonra gelir.
        const center = Math.hypot((x - (r.left + r.right) / 2) / r.width, (y - (r.top + r.bottom) / 2) / r.height);
        const score = outside > 0 ? 10 + outside : center;
        if (score < bestScore) { bestScore = score; best = el.dataset.uid; }
      });
      return best;
    };
    const move = (event) => {
      const start = dragStart.current;
      if (!start) return;
      if (event.cancelable) event.preventDefault();
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) start.moved = true;
      const point = pointOf(event);
      if (start.moved) setDrag((current) => current && { ...current, x: point.x, y: point.y, target: targetAt(point), moved: true });
    };
    const up = (event) => {
      const start = dragStart.current;
      const target = targetAt(pointOf(event));
      dragStart.current = null;
      setDrag(null);
      if (!start) return;
      if (!start.moved) setNotice(t("dragHint"));
      else if (target) applySauce(target, start.id);
    };
    const cancel = () => setDrag(null);
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
    // applySauce her render'da yenilenir; dinleyiciler sürükleme boyunca bir kez kurulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);
  // Klavyeyle (Enter/Boşluk) kullanılırsa sos, bu sosu henüz almamış en son eklenen ürüne dökülür.
  const keyboardSauce = (extra, event) => {
    if (event.detail !== 0 || closed) return;
    const target = [...entries].reverse().find((entry) => !(entry.sauces || []).includes(extra.id));
    if (target) applySauce(target.uid, extra.id);
    else setNotice(entries.length ? t("allHaveSauce", { sauce: tr(extra, "short").toLocaleLowerCase(lang === "en" ? "en" : "tr-TR") }) : t("addFirst"));
  };
  const sauceCount = (id) => sauceIds.filter((item) => item === id).length;

  const chooseBox = (next) => {
    if (closed || next.id === boxId) return;
    if (entries.length > next.capacity) { setNotice(t("removeFirst", { box: tr(next, "label"), n: entries.length - next.capacity })); return; }
    if (next.capacity < box.capacity) setEntries((current) => compactSlots(current));
    setBoxId(next.id);
  };

  const openCheckout = () => {
    if (!entries.length) { setNotice(t("empty")); return; }
    setSheetOpen(true);
  };
  const closeBox = () => { setSheetOpen(false); setClosed(true); saveLastBox({ boxId, ribbonId, entries }); };
  // Paylaş: telefonda sistemin paylaşım menüsü, olmazsa bağlantı panoya kopyalanır.
  const shareBox = async () => {
    const url = shareUrl({ boxId, ribbonId, entries });
    try {
      if (navigator.share) { await navigator.share({ title: t("shareTitle"), text: t("shareText"), url }); return; }
    } catch (error) { if (error?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); setNotice(t("linkCopied")); } catch { window.prompt(t("share"), url); }
  };
  const reuseLastBox = () => {
    if (!lastBox) return;
    setBoxId(lastBox.boxId);
    setRibbonId(lastBox.ribbonId);
    setEntries(toEntries(lastBox.entries));
    setLastBox(null);
  };
  const restart = () => { setFinale("idle"); setClosed(false); setEntries([]); setNote(""); setRibbonId(ribbons[0].id); setBoxId("orta"); setLastBox(null); };
  const editBox = () => { setFinale("idle"); setClosed(false); };

  const countOf = (id) => items.filter((item) => item === id).length;
  const boxWidth = layout.boxWidth[box.id];
  const boxHeight = (boxWidth / box.geometry.aspect) * layout.aspect;

  return (
    <section className="bk-builder" aria-label={t("builder")}>
      <div className="bk-scene-scroll" ref={scrollRef}>
        <div className={`bk-scene${phone ? " is-phone" : ""}${layout.compact ? " is-compact" : ""}`} style={{ aspectRatio: layout.aspect }}>
          <img className="bk-scene-bg" src={layout.bg} alt="" draggable="false"
            style={{ left: `${layout.frame.left}%`, top: `${layout.frame.top}%`, width: `${layout.frame.width}%`, height: `${layout.frame.height}%` }} />

          <p className="bk-brand">Bakery Bloom</p>
          {/* Sağ üst: dil, yardım (rehberi yeniden açar), ses ayarları. */}
          <div className="bk-topbar">
          <div className="bk-lang" role="radiogroup" aria-label={t("language")}>
            {["tr", "en"].map((code) => (
              <button key={code} type="button" role="radio" aria-checked={lang === code} className={lang === code ? "is-selected" : ""} onClick={() => setLang(code)}>{code.toUpperCase()}</button>
            ))}
          </div>
          <button type="button" className="bk-sound bk-help" onClick={() => setIntro(true)} aria-label={t("help")} title={t("help")}><FiHelpCircle aria-hidden="true" /></button>
          {/* Ses ayarları: hoparlör düğmesi paneli açar; efekt ve müzik düzeyi, müzik parçası, hepsini kapatma. */}
          <div className="bk-audio" ref={audioRef}>
            <button type="button" className="bk-sound" onClick={() => setMusicMenu((open) => !open)} aria-haspopup="true" aria-expanded={musicMenu}
              aria-label={t("sound")} title={t("sound")}>
              {sound ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
            </button>
            <AnimatePresence>
              {musicMenu && (
                <motion.div className="bk-audio-panel" role="dialog" aria-label={t("sound")}
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
                  <label className="bk-audio-row" htmlFor="bk-fx-vol"><FiVolume2 aria-hidden="true" /> {t("effects")}</label>
                  <input id="bk-fx-vol" type="range" min="0" max="1" step="0.05" value={fxVol} disabled={!sound} onChange={(event) => changeFx(Number(event.target.value))} />
                  <label className="bk-audio-row" htmlFor="bk-music-vol"><FiMusic aria-hidden="true" /> {t("music")}</label>
                  <input id="bk-music-vol" type="range" min="0" max="1" step="0.05" value={musVol} disabled={!sound || music === "off"} onChange={(event) => changeMusic(Number(event.target.value))} />
                  <div className="bk-audio-tracks" role="radiogroup" aria-label={t("musicGroup")}>
                    {tracks.map((track) => (
                      <button key={track.id} type="button" role="radio" aria-checked={music === track.id} className={music === track.id ? "is-selected" : ""} onClick={() => chooseMusic(track.id)}>{tr(track)}</button>
                    ))}
                    <button type="button" role="radio" aria-checked={music === "off"} className={music === "off" ? "is-selected" : ""} onClick={() => chooseMusic("off")}>{t("noMusic")}</button>
                  </div>
                  <button type="button" className="bk-audio-mute" aria-pressed={!sound} onClick={toggleSound}>
                    {sound ? <><FiVolumeX aria-hidden="true" /> {t("muteAll")}</> : <><FiVolume2 aria-hidden="true" /> {t("unmute")}</>}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </div>

          {/* Cam vitrin (telefonda arka plan görselinin içinde) */}
          {layout.counter && (
            <img className="bk-counter" src="/assets/scene/vitrin.webp" alt="" draggable="false"
              style={{ left: `${layout.counter.left}%`, top: `${layout.counter.top}%`, width: `${layout.counter.width}%` }} />
          )}

          {/* Vitrin */}
          {shelfRows.map((row, r) => {
            const { y, x0, x1, ownPlates } = layout.shelves[r];
            return row.map((product, i) => (
              <ShelfItem key={product.id} product={product} y={y} row={r} x={x0 + ((i + 0.5) / row.length) * (x1 - x0)}
                count={countOf(product.id)} onAdd={addProduct} full={full || closed} cm={layout.cm} plate={ownPlates ? 0 : layout.plate} />
            ));
          })}

          {/* Vitrin camı: ürünlerin önünde hafif yansıma, ürünler camın arkasında görünsün */}
          <span className="bk-vitrin-glass" aria-hidden="true" />

          {/* Kasa ve fiyat */}
          {/* Fiyat, eski tip kasanın üstteki cam penceresinde yazar */}
          <PriceRegister total={total} printing={finale === "print"} />

          {/* Kutu */}
          <div className="bk-box-spot" style={{ width: `${boxWidth}%`, left: `${layout.boxX[box.id]}%`, top: `${layout.boxBottom[box.id] - boxHeight}%` }}>
            <BakeryBox box={box} items={entries} ribbon={ribbon} note={note} closed={closed} onRemove={removeEntry} targetUid={drag?.target || null} />
          </div>

          {/* Ekstralar: kap sürüklenip kutudaki bir ürünün üstüne bırakılır */}
          <div className="bk-extras" role="group" aria-label={t("saucesGroup")}>
            {!closed && <p className="bk-extras-hint" aria-hidden="true">{t("sauceHint")}</p>}
            {extras.filter((extra) => extra.available !== false).map((extra) => {
              const count = sauceCount(extra.id);
              const held = drag?.id === extra.id;
              return (
                <button key={extra.id} type="button" className={`bk-extra${count ? " is-on" : ""}${held ? " is-held" : ""}`} disabled={closed}
                  onPointerDown={(event) => startDrag(extra, event)} onClick={(event) => keyboardSauce(extra, event)}
                  aria-label={`${t("sauceAria", { name: tr(extra), price: formatPrice(extra.price) })}${count ? t("sauceCount", { n: count }) : ""}`}>
                  <img src={extra.photo} alt="" draggable="false" />
                  <span className="bk-tag"><strong>{tr(extra, "short")}</strong><span>+{formatPrice(extra.price)}</span></span>
                  {count > 0 && <span className="bk-count" aria-hidden="true">{count}</span>}
                </button>
              );
            })}
          </div>

          {/* Alt çubuk */}
          <div className="bk-bar">
            {closed ? (
              <>
                <span className="bk-bar-done">{t("done")}</span>
                <button type="button" className="bk-bar-ghost" onClick={() => setFinale("show")}><FiFileText aria-hidden="true" /> {t("receipt")}</button>
                <button type="button" className="bk-bar-ghost" onClick={shareBox}><FiShare2 aria-hidden="true" /> {t("share")}</button>
                <button type="button" className="bk-bar-ghost" onClick={editBox}><FiEdit2 aria-hidden="true" /> {t("edit")}</button>
                <button type="button" className="bk-bar-cta" onClick={restart}><FiRefreshCw aria-hidden="true" /> {t("newBox")}</button>
              </>
            ) : (
              <>
                <div className="bk-sizes" role="radiogroup" aria-label={t("boxSize")}>
                  {boxSizes.map((option) => (
                    <button key={option.id} type="button" role="radio" aria-checked={boxId === option.id} className={boxId === option.id ? "is-selected" : ""} onClick={() => chooseBox(option)}>
                      {tr(option, "short")} <small>{option.capacity}</small>
                    </button>
                  ))}
                </div>
                <span className="bk-bar-count">{entries.length}/{box.capacity} <i aria-hidden="true">·</i> {formatPrice(total)}</span>
                <button type="button" className="bk-bar-cta" onClick={openCheckout}>{t("closeBox")} <FiArrowUpRight aria-hidden="true" /></button>
              </>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {finale === "show" && (
          <FinalReceipt box={box} entries={entries} items={items} extras={sauceIds.map((id) => extraById[id])} ribbon={ribbon} note={note} total={total} boxScale={100 / boxWidth}
            onClose={() => setFinale("done")} onRestart={restart} onEdit={editBox} onShare={shareBox} />
        )}
      </AnimatePresence>

      {/* Kapatmadan önce: kurdele, not ve özet */}
      <AnimatePresence>
        {sheetOpen && (
          <motion.div className="bk-sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetOpen(false)}>
            <motion.div className="bk-sheet" role="dialog" aria-modal="true" aria-label={t("closeBox")} onClick={(event) => event.stopPropagation()}
              initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
              <button type="button" className="bk-sheet-close" onClick={() => setSheetOpen(false)} aria-label={t("close")}><FiX /></button>
              <h2>{t("finishing")}</h2>
              <p className="bk-label">{t("ribbonColor")}</p>
              <div className="bk-ribbons" role="radiogroup" aria-label={t("ribbonColor")}>
                {ribbons.map((item) => (
                  <button key={item.id} type="button" role="radio" aria-checked={ribbonId === item.id} className={`bk-ribbon-swatch${ribbonId === item.id ? " is-selected" : ""}`}
                    onClick={() => setRibbonId(item.id)} style={{ "--swatch": item.color }}>
                    <i aria-hidden="true" /> {tr(item, "label")}
                  </button>
                ))}
              </div>
              <label className="bk-label" htmlFor="bk-note">{t("noteCard")} <span>{t("optional", { price: formatPrice(GIFT_NOTE_PRICE) })}</span></label>
              <textarea id="bk-note" className="bk-note" rows={2} maxLength={GIFT_NOTE_LIMIT} value={note} placeholder={t("notePlaceholder")} onChange={(event) => setNote(event.target.value)} />
              <OrderReceipt box={box} items={items} extras={sauceIds.map((id) => extraById[id])} ribbon={ribbon} note={note} total={total} />
              <button type="button" className="bk-bar-cta bk-sheet-cta" onClick={closeBox}>{t("closeBox")} <FiCheck aria-hidden="true" /></button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sürüklenen kap: imleci takip eder, bir ürünün üstüne gelince dökmeye hazır eğilir. */}
      {drag?.moved && (() => {
        const sauce = extraById[drag.id];
        const targetName = drag.target ? tr(productById[entries.find((entry) => entry.uid === drag.target)?.productId]) : null;
        return (
          <>
            <motion.img className="bk-sauce-ghost" src={sauce.photo} alt="" draggable="false"
              style={{ left: drag.x, top: drag.y }} initial={{ rotate: -10, scale: 0.9 }}
              animate={{ rotate: drag.target ? -38 : -12, scale: 1 }} transition={{ type: "spring", stiffness: 320, damping: 20 }} />
            {/* Sosun döküleceği nokta ve hedef ürünün adı */}
            <span className={`bk-pour-dot${drag.target ? " is-on" : ""}`} style={{ left: drag.x, top: drag.y, "--sauce": sauce.color }} aria-hidden="true" />
            {targetName && <span className="bk-pour-label" style={{ left: drag.x, top: drag.y }}>{tr(sauce, "short")} → {targetName}</span>}
          </>
        );
      })()}

      {/* Önceki kutu önerisi: boş kutuyla açılınca, alt çubuğun üstünde küçük bir kart. */}
      <AnimatePresence>
        {lastBox && !entries.length && !closed && !intro && (
          <motion.div className="bk-last" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
            <button type="button" className="bk-last-main" onClick={reuseLastBox}>
              <FiRotateCcw aria-hidden="true" />
              <span><strong>{t("lastBox")}</strong><small>{tr(boxById[lastBox.boxId], "label")} · {t("lastBoxSub", { n: lastBox.entries.length, price: formatPrice(lastBox.total) })}</small></span>
            </button>
            <button type="button" className="bk-last-x" onClick={() => setLastBox(null)} aria-label={t("dismiss")}><FiX aria-hidden="true" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <IntroGuide open={intro} onClose={() => setIntro(false)} />

      <AnimatePresence>
        {notice && <motion.p className="bk-toast" role="status" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>{notice}</motion.p>}
      </AnimatePresence>
    </section>
  );
}
