import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiEdit2, FiRefreshCw, FiX } from "react-icons/fi";
import BakeryBox from "./BakeryBox";
import OrderReceipt from "./OrderReceipt";
import PastryArt from "./PastryArt";
import { boxById, boxSizes, calculateTotal, extraById, extras, formatPrice, GIFT_NOTE_LIMIT, GIFT_NOTE_PRICE, products, ribbons, scene } from "../data/products";
import "../assets/css/bakery-builder.css";

// Tek sahne: arkada cam vitrin (ürünler tabaklarda, etiketli), önde açık kutu, solda kasa (toplam fiyat),
// sağda ekstra kapları, altta boyut + sayaç + kapatma çubuğu. Tüm konumlar sahnenin yüzdesi olarak verilir;
// sahne arka plan görselinin en/boy oranını korur ve yazılar sahne genişliğine (cqw) göre ölçeklenir.

// Vitrin rafları: ürünlerin tabana oturduğu yükseklik ve rafın yatay aralığı (arka plan görselinden ölçüldü).
const SHELVES = [
  { y: 32.9, x0: 21, x1: 79, count: 5 },
  { y: 43.4, x0: 26.8, x1: 73.2, count: 4 }, // üst rafın etiketleri ürünlere binmesin: aralara denk gelir
  { y: 53.6, x0: 19, x1: 81, count: 5 },
];
const CM_TO_STAGE = 0.5; // 1 cm ürün = sahne genişliğinin %0,5'i
const PLATE_W = 8.2;
// Vitrinde tabakta daha büyük ya da küçük durması gereken ürünler (kutudaki boyutu etkilemez).
const SHELF_SCALE = { brownie: 1.3 };

// Kutunun sahnedeki genişliği (boyuna göre) ve tabanı.
const BOX_WIDTH = { kucuk: 17, orta: 22, buyuk: 23.5 };
const BOX_BOTTOM = 94;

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

// Ürünleri raflara (iki cam raf + vitrin tabanı) her rafın count değeri kadar sırayla böler; fazlası son rafa.
const shelfRows = (() => {
  const rows = [];
  let start = 0;
  SHELVES.forEach((shelf, r) => {
    const end = r === SHELVES.length - 1 ? products.length : start + shelf.count;
    rows.push(products.slice(start, end));
    start = end;
  });
  return rows;
})();

function ShelfItem({ product, x, y, row, count, onAdd, full }) {
  const width = product.sizeCm * CM_TO_STAGE * (SHELF_SCALE[product.id] ?? 1);
  return (
    <button type="button" className={`bk-shelf-item${count ? " is-picked" : ""}`} style={{ left: `${x}%`, top: `${y}%`, zIndex: 12 - row }}
      onClick={(event) => onAdd(product, event)} aria-disabled={full}
      aria-label={`${product.name} ekle, ${formatPrice(product.price)}${count ? `, kutuda ${count} adet` : ""}`}>
      <img className="bk-plate" src="/assets/scene/tabak.webp" alt="" draggable="false" style={{ width: `${PLATE_W}cqw` }} />
      {/* Tabakta iki tane: arkadaki biraz solda ve geride, öndeki sağda ve onun üstünde. */}
      <span className="bk-shelf-art is-back" style={{ width: `${width * 0.8}cqw`, aspectRatio: product.aspect, "--dx": `${-width * 0.15}cqw` }}><PastryArt product={product} /></span>
      <span className="bk-shelf-art is-front" style={{ width: `${width * 0.84}cqw`, aspectRatio: product.aspect, "--dx": `${width * 0.13}cqw` }}><PastryArt product={product} /></span>
      <span className="bk-tag"><strong>{product.name}</strong><span>{formatPrice(product.price)}</span></span>
      {count > 0 && <span className="bk-count" aria-hidden="true">{count}</span>}
    </button>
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
  const scrollRef = useRef(null);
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
    setEntries((current) => [...current, { uid: nextUid(), productId: product.id, slot: freeSlot(current), from }]);
  };
  const removeEntry = (uid) => setEntries((current) => current.filter((entry) => entry.uid !== uid));

  const applySauce = (uid, sauceId) => {
    const entry = entriesRef.current.find((item) => item.uid === uid);
    if (!entry) return;
    if ((entry.sauces || []).includes(sauceId)) { setNotice(`Bu üründe zaten ${extraById[sauceId].short.toLocaleLowerCase("tr-TR")} var.`); return; }
    setEntries((current) => current.map((item) => (item.uid === uid && !(item.sauces || []).includes(sauceId) ? { ...item, sauces: [...(item.sauces || []), sauceId] } : item)));
  };

  // Sos kabı sürüklenip kutudaki bir ürünün üstüne bırakılır; sos yalnızca o ürüne dökülür.
  const startDrag = (extra, event) => {
    if (closed || event.button > 0) return;
    event.preventDefault();
    dragStart.current = { id: extra.id, x: event.clientX, y: event.clientY, moved: false };
    setDrag({ id: extra.id, x: event.clientX, y: event.clientY, target: null });
  };
  const dragging = Boolean(drag);
  useEffect(() => {
    if (!dragging) return undefined;
    const targetAt = (x, y) => {
      const hit = document.elementsFromPoint(x, y).find((el) => el.dataset && el.dataset.uid);
      return hit ? hit.dataset.uid : null;
    };
    const move = (event) => {
      const start = dragStart.current;
      if (!start) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) start.moved = true;
      if (start.moved) setDrag((current) => current && { ...current, x: event.clientX, y: event.clientY, target: targetAt(event.clientX, event.clientY), moved: true });
    };
    const up = (event) => {
      const start = dragStart.current;
      const target = targetAt(event.clientX, event.clientY);
      dragStart.current = null;
      setDrag(null);
      if (!start) return;
      if (!start.moved) setNotice("Sosu kutudaki bir ürünün üstüne sürükleyip bırak.");
      else if (target) applySauce(target, start.id);
    };
    const cancel = () => setDrag(null);
    window.addEventListener("pointermove", move);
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
  const boxWidth = BOX_WIDTH[box.id];
  const boxHeight = (boxWidth / box.geometry.aspect) * scene.bg;

  return (
    <section className="bk-builder" aria-label="Pastane kutusu oluşturucu">
      <div className="bk-scene-scroll" ref={scrollRef}>
        <div className="bk-scene" style={{ aspectRatio: scene.bg }}>
          <img className="bk-scene-bg" src="/assets/scene/bg.webp" alt="" draggable="false" />

          <p className="bk-brand">Bakery Bloom</p>
          <p className="bk-box-pill" aria-live="polite">Kutun <strong>{entries.length}</strong></p>

          {/* Vitrin */}
          {shelfRows.map((row, r) => {
            const { y, x0, x1 } = SHELVES[r];
            return row.map((product, i) => (
              <ShelfItem key={product.id} product={product} y={y} row={r} x={x0 + ((i + 0.5) / row.length) * (x1 - x0)}
                count={countOf(product.id)} onAdd={addProduct} full={full || closed} />
            ));
          })}

          {/* Vitrin camı: ürünlerin önünde hafif yansıma, ürünler camın arkasında görünsün */}
          <span className="bk-vitrin-glass" aria-hidden="true" />

          {/* Kasa ve fiyat */}
          <img className="bk-register" src="/assets/scene/kasa.webp" alt="" draggable="false" />
          <motion.p key={total} className="bk-price-plaque" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18 }}>
            {formatPrice(total)}
          </motion.p>

          {/* Kutu */}
          <div className="bk-box-spot" style={{ width: `${boxWidth}%`, top: `${BOX_BOTTOM - boxHeight}%` }}>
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
      {drag?.moved && (
        <motion.img className="bk-sauce-ghost" src={extraById[drag.id].photo} alt="" draggable="false"
          style={{ left: drag.x, top: drag.y }} initial={{ rotate: -10, scale: 0.9 }}
          animate={{ rotate: drag.target ? -48 : -14, scale: drag.target ? 1.05 : 1 }} transition={{ type: "spring", stiffness: 320, damping: 20 }} />
      )}

      <AnimatePresence>
        {notice && <motion.p className="bk-toast" role="status" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>{notice}</motion.p>}
      </AnimatePresence>
    </section>
  );
}
