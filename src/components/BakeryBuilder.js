import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiEdit2, FiRefreshCw, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import BakeryBox from "./BakeryBox";
import OrderReceipt from "./OrderReceipt";
import PastryArt from "./PastryArt";
import { boxById, boxSizes, calculateTotal, extraById, extras, formatPrice, GIFT_NOTE_LIMIT, GIFT_NOTE_PRICE, productById, products, ribbons, scene } from "../data/products";
import { playAdd, playCoin, playRemove, playSauce, setSoundOn, soundOn } from "../lib/sounds";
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
const SHELF_SCALE = { brownie: 1.3, kruvasan: 0.8 };

let uidCounter = 0;
const nextUid = () => `item-${(uidCounter += 1)}`;
// slot: ürünün kutudaki sabit yeri. Bir ürün çıkınca diğerleri yerinde kalır; boşalan yere sonraki ürün girer.
const toEntries = (ids) => ids.map((productId, slot) => ({ uid: nextUid(), productId, slot, from: null }));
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
  const width = product.sizeCm * cm * (SHELF_SCALE[product.id] ?? 1);
  return (
    <button type="button" className={`bk-shelf-item${count ? " is-picked" : ""}`} style={{ left: `${x}%`, top: `${y}%`, zIndex: 12 - row }}
      onClick={(event) => onAdd(product, event)} aria-disabled={full}
      aria-label={`${product.name} ekle, ${formatPrice(product.price)}${count ? `, kutuda ${count} adet` : ""}`}>
      {plate > 0 && <img className="bk-plate" src="/assets/scene/tabak.webp" alt="" draggable="false" style={{ width: `${plate}cqw` }} />}
      {/* Tabakta iki tane: arkadaki biraz solda ve geride, öndeki sağda ve onun üstünde. */}
      <span className="bk-shelf-art is-back" style={{ width: `${width * 0.8}cqw`, aspectRatio: product.aspect, "--dx": `${-width * 0.15}cqw` }}><PastryArt product={product} /></span>
      <span className="bk-shelf-art is-front" style={{ width: `${width * 0.84}cqw`, aspectRatio: product.aspect, "--dx": `${width * 0.13}cqw` }}><PastryArt product={product} /></span>
      <span className="bk-tag"><strong>{product.name}</strong><span>{formatPrice(product.price)}</span></span>
      {count > 0 && <span className="bk-count" aria-hidden="true">{count}</span>}
    </button>
  );
}

// Kasa: toplam artınca yukarıdan küçük altın paralar dönerek düşer ve fiyat göstergesinin arkasından kasaya girer;
// her biri girerken çınlar. Fiyat eski değerden yeniye sayar. Azalınca yalnızca geri sayar.
// Hareket azaltma tercihinde para düşmez, fiyat doğrudan değişir (tek çınlama yine çalar).
let coinBurst = 0;
const COIN_FALL = 0.62; // saniye
function PriceRegister({ total }) {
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
      <img src="/assets/scene/kasa.webp" alt="" draggable="false" />
      <motion.p key={total} className="bk-price-plaque" aria-live="polite" aria-label={formatPrice(total)}
        initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14, delay: total > 0 && !reduced ? COIN_FALL * 0.8 : 0 }}>
        {formatPrice(shown)}
      </motion.p>
    </div>
  );
}

export default function BakeryBuilder({ preset = null, onTotalChange }) {
  const [boxId, setBoxId] = useState(preset?.boxId || "orta");
  const [entries, setEntries] = useState(() => toEntries(preset?.items || []));
  // Sürüklenen sos kabı: kimliği, imleç konumu ve altındaki ürün (uid).
  const [drag, setDrag] = useState(null);
  const dragStart = useRef(null);
  const [ribbonId, setRibbonId] = useState(preset?.ribbonId || ribbons[0].id);
  const [note, setNote] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [closed, setClosed] = useState(false);
  const [notice, setNotice] = useState("");
  const [sound, setSound] = useState(soundOn);
  const toggleSound = () => { setSoundOn(!sound); setSound(!sound); };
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
    const timer = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(timer);
  }, [notice]);
  // Dar ekranda sahne yatay kayar; açılışta kutunun olduğu ortaya kaydır.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  const addProduct = (product, event) => {
    if (closed) return;
    if (full) { setNotice("Kutun dolu. Daha büyük bir kutu seçebilir ya da ürüne dokunup çıkarabilirsin."); return; }
    const rect = event?.currentTarget?.querySelector(".bk-shelf-art.is-front")?.getBoundingClientRect();
    const from = rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
    playAdd();
    setEntries((current) => [...current, { uid: nextUid(), productId: product.id, slot: freeSlot(current), from }]);
    if (phone) setNotice(`${product.name} kutuna eklendi · ${formatPrice(product.price)}`);
  };
  const removeEntry = (uid) => { playRemove(); setEntries((current) => current.filter((entry) => entry.uid !== uid)); };

  const applySauce = (uid, sauceId) => {
    const entry = entriesRef.current.find((item) => item.uid === uid);
    if (!entry) return;
    if ((entry.sauces || []).includes(sauceId)) { setNotice(`Bu üründe zaten ${extraById[sauceId].short.toLocaleLowerCase("tr-TR")} var.`); return; }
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
    // Dokunmatikte parmak hedefi kapatır: kap ve döküm noktası parmağın biraz üstünde tutulur. Ürünün tam üstünde
    // değilse en yakın ürün (parmakta geniş, farede dar bir payla) seçilir.
    const LIFT = 56;
    const pointOf = (event) => {
      const touch = dragStart.current?.touch;
      return { x: event.clientX, y: event.clientY - (touch ? LIFT : 0), reach: touch ? 46 : 14 };
    };
    const targetAt = ({ x, y, reach }) => {
      const hit = document.elementsFromPoint(x, y).find((el) => el.dataset && el.dataset.uid);
      if (hit) return hit.dataset.uid;
      let best = null;
      let bestDist = reach;
      document.querySelectorAll(".bk-slot-item[data-uid]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        const dist = Math.hypot(dx, dy);
        if (dist < bestDist) { bestDist = dist; best = el.dataset.uid; }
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
      if (!start.moved) setNotice("Sosu kutudaki bir ürünün üstüne sürükleyip bırak.");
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
    else setNotice(entries.length ? `Kutudaki tüm ürünlerde ${extra.short.toLocaleLowerCase("tr-TR")} var.` : "Önce vitrinden ürün ekle.");
  };
  const sauceCount = (id) => sauceIds.filter((item) => item === id).length;

  const chooseBox = (next) => {
    if (closed || next.id === boxId) return;
    if (entries.length > next.capacity) { setNotice(`${next.label} için önce ${entries.length - next.capacity} ürün çıkarmalısın.`); return; }
    if (next.capacity < box.capacity) setEntries((current) => compactSlots(current));
    setBoxId(next.id);
  };

  const openCheckout = () => {
    if (!entries.length) { setNotice("Kutun boş. Vitrinden birkaç lezzet seç."); return; }
    setSheetOpen(true);
  };
  const closeBox = () => { setSheetOpen(false); setClosed(true); };
  const restart = () => { setClosed(false); setEntries([]); setNote(""); setRibbonId(ribbons[0].id); setBoxId("orta"); };

  const countOf = (id) => items.filter((item) => item === id).length;
  const boxWidth = layout.boxWidth[box.id];
  const boxHeight = (boxWidth / box.geometry.aspect) * layout.aspect;

  return (
    <section className="bk-builder" aria-label="Pastane kutusu oluşturucu">
      <div className="bk-scene-scroll" ref={scrollRef}>
        <div className={`bk-scene${phone ? " is-phone" : ""}${layout.compact ? " is-compact" : ""}`} style={{ aspectRatio: layout.aspect }}>
          <img className="bk-scene-bg" src={layout.bg} alt="" draggable="false"
            style={{ left: `${layout.frame.left}%`, top: `${layout.frame.top}%`, width: `${layout.frame.width}%`, height: `${layout.frame.height}%` }} />

          <p className="bk-brand">Bakery Bloom</p>
          <button type="button" className="bk-sound" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Sesi kapat" : "Sesi aç"} title={sound ? "Sesi kapat" : "Sesi aç"}>
            {sound ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
          </button>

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
          <PriceRegister total={total} />

          {/* Kutu */}
          <div className="bk-box-spot" style={{ width: `${boxWidth}%`, left: `${layout.boxX[box.id]}%`, top: `${layout.boxBottom[box.id] - boxHeight}%` }}>
            <BakeryBox box={box} items={entries} ribbon={ribbon} note={note} closed={closed} onRemove={removeEntry} targetUid={drag?.target || null} />
          </div>

          {/* Ekstralar: kap sürüklenip kutudaki bir ürünün üstüne bırakılır */}
          <div className="bk-extras" role="group" aria-label="Soslar: kutudaki bir ürünün üstüne sürükle">
            {!closed && <p className="bk-extras-hint" aria-hidden="true">Sosu bir ürünün üstüne sürükle</p>}
            {extras.map((extra) => {
              const count = sauceCount(extra.id);
              const held = drag?.id === extra.id;
              return (
                <button key={extra.id} type="button" className={`bk-extra${count ? " is-on" : ""}${held ? " is-held" : ""}`} disabled={closed}
                  onPointerDown={(event) => startDrag(extra, event)} onClick={(event) => keyboardSauce(extra, event)}
                  aria-label={`${extra.name}, ürün başına ${formatPrice(extra.price)}${count ? `, ${count} üründe` : ""}`}>
                  <img src={extra.photo} alt="" draggable="false" />
                  <span className="bk-tag"><strong>{extra.short}</strong><span>+{formatPrice(extra.price)}</span></span>
                  {count > 0 && <span className="bk-count" aria-hidden="true">{count}</span>}
                </button>
              );
            })}
          </div>

          {/* Alt çubuk */}
          <div className="bk-bar">
            {closed ? (
              <>
                <span className="bk-bar-done">Afiyet olsun! Kutun hazır.</span>
                <button type="button" className="bk-bar-ghost" onClick={() => setClosed(false)}><FiEdit2 aria-hidden="true" /> Düzenle</button>
                <button type="button" className="bk-bar-cta" onClick={restart}><FiRefreshCw aria-hidden="true" /> Yeni kutu</button>
              </>
            ) : (
              <>
                <div className="bk-sizes" role="radiogroup" aria-label="Kutu boyutu">
                  {boxSizes.map((option) => (
                    <button key={option.id} type="button" role="radio" aria-checked={boxId === option.id} className={boxId === option.id ? "is-selected" : ""} onClick={() => chooseBox(option)}>
                      {option.label.replace(" Kutu", "")} <small>{option.capacity}</small>
                    </button>
                  ))}
                </div>
                <span className="bk-bar-count">{entries.length}/{box.capacity} <i aria-hidden="true">·</i> {formatPrice(total)}</span>
                <button type="button" className="bk-bar-cta" onClick={openCheckout}>Kutuyu Kapat <FiArrowUpRight aria-hidden="true" /></button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Kapatmadan önce: kurdele, not ve özet */}
      <AnimatePresence>
        {sheetOpen && (
          <motion.div className="bk-sheet-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheetOpen(false)}>
            <motion.div className="bk-sheet" role="dialog" aria-modal="true" aria-label="Kutunu kapat" onClick={(event) => event.stopPropagation()}
              initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
              <button type="button" className="bk-sheet-close" onClick={() => setSheetOpen(false)} aria-label="Kapat"><FiX /></button>
              <h2>Son dokunuş</h2>
              <p className="bk-label">Kurdele rengi</p>
              <div className="bk-ribbons" role="radiogroup" aria-label="Kurdele rengi">
                {ribbons.map((item) => (
                  <button key={item.id} type="button" role="radio" aria-checked={ribbonId === item.id} className={`bk-ribbon-swatch${ribbonId === item.id ? " is-selected" : ""}`}
                    onClick={() => setRibbonId(item.id)} style={{ "--swatch": item.color }}>
                    <i aria-hidden="true" /> {item.label}
                  </button>
                ))}
              </div>
              <label className="bk-label" htmlFor="bk-note">Not kartı <span>(isteğe bağlı, +{formatPrice(GIFT_NOTE_PRICE)})</span></label>
              <textarea id="bk-note" className="bk-note" rows={2} maxLength={GIFT_NOTE_LIMIT} value={note} placeholder="Örn. İyi ki doğdun!" onChange={(event) => setNote(event.target.value)} />
              <OrderReceipt box={box} items={items} extras={sauceIds.map((id) => extraById[id])} ribbon={ribbon} note={note} total={total} />
              <button type="button" className="bk-bar-cta bk-sheet-cta" onClick={closeBox}>Kutuyu Kapat <FiCheck aria-hidden="true" /></button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sürüklenen kap: imleci takip eder, bir ürünün üstüne gelince dökmeye hazır eğilir. */}
      {drag?.moved && (() => {
        const sauce = extraById[drag.id];
        const targetName = drag.target ? productById[entries.find((entry) => entry.uid === drag.target)?.productId]?.name : null;
        return (
          <>
            <motion.img className="bk-sauce-ghost" src={sauce.photo} alt="" draggable="false"
              style={{ left: drag.x, top: drag.y }} initial={{ rotate: -10, scale: 0.9 }}
              animate={{ rotate: drag.target ? -38 : -12, scale: 1 }} transition={{ type: "spring", stiffness: 320, damping: 20 }} />
            {/* Sosun döküleceği nokta ve hedef ürünün adı */}
            <span className={`bk-pour-dot${drag.target ? " is-on" : ""}`} style={{ left: drag.x, top: drag.y, "--sauce": sauce.color }} aria-hidden="true" />
            {targetName && <span className="bk-pour-label" style={{ left: drag.x, top: drag.y }}>{sauce.short} → {targetName}</span>}
          </>
        );
      })()}

      <AnimatePresence>
        {notice && <motion.p className="bk-toast" role="status" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>{notice}</motion.p>}
      </AnimatePresence>
    </section>
  );
}
