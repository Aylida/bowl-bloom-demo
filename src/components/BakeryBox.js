import React, { useLayoutEffect, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { boxById, extraById, productById } from "../data/products";
import { currentLang, tr, translate } from "../lib/i18n";

// Kutuda (üstten görünüş) ürüne özel boyut ayarı; vitrindeki boyutu etkilemez.
// Babka, fıstıklı rulo ve düğüm kutuda aynı boyda (8,6 cm), vitrinde kendi boylarında.
const TOP_SCALE = { "san-sebastian": 0.72, "limonlu-kek": 1.18, donut: 0.88, babka: 8.6 / 9.5, "fistikli-rulo": 8.6 / 10, "kakuleli-dugum": 8.6 / 9.5 };
// Kutuda 90° döndürülerek yatırılan ürünler (uzun dilim hücresine dik oturur, yanlara sarkmaz).
const TOP_TURN = new Set(["limonlu-kek"]);

// Kutu tam üstten görünür. Zemin (floor) ve kapalı kutunun penceresi (window) boxGeometry.json içinde, kutu
// görselinin yüzdesi olarak durur. Zemin sütun × sıra hücrelere bölünür; her ürün kendi sabit hücresinin ortasına,
// gerçek boyutuna (sizeCm, kutunun floorCm genişliğine oranla) göre basılır. Hücreye sığmayan ürün küçülür.

const INSET = 0.035; // ürünler kâğıdın duvara kıvrıldığı kenardan bu kadar içeride durur
const SPREAD = 1.12; // ürün hücresinden bu kadar taşabilir (komşusuna hafifçe biner)
export function boxLayout(box, entries) {
  const { cols, rows, geometry } = box;
  const { tl, br } = geometry.floor;
  const aspect = geometry.aspect; // genişlik / yükseklik: yatay yüzdeyi dikey yüzdeye çevirir
  const fx0 = tl[0] + (br[0] - tl[0]) * INSET;
  const fx1 = br[0] - (br[0] - tl[0]) * INSET;
  const fy0 = tl[1] + (br[0] - tl[0]) * INSET * aspect;
  const fy1 = br[1] - (br[0] - tl[0]) * INSET * aspect;
  const cellW = (fx1 - fx0) / cols;
  const cellH = (fy1 - fy0) / rows;
  const perCm = (br[0] - tl[0]) / box.floorCm;
  const out = new Array(entries.length);
  entries.forEach((entry, i) => {
    const product = productById[entry.productId];
    const slot = entry.slot ?? i;
    if (!product || slot >= cols * rows) return;
    const col = slot % cols;
    const row = Math.floor(slot / cols);
    // Fotoğrafın kendi eni ve boyu (ikisi de yatay yüzde biriminde); döndürülen üründe kapladığı yer yer değiştirir.
    const photoW = product.sizeCm * perCm * (TOP_SCALE[product.id] ?? 1);
    const photoH = photoW / product.topAspect;
    const turn = TOP_TURN.has(product.id);
    let width = turn ? photoH : photoW;
    let height = (turn ? photoW : photoH) * aspect;
    const fit = Math.min(1, (cellW * SPREAD) / width, (cellH * SPREAD) / height);
    width *= fit;
    height *= fit;
    const cx = fx0 + cellW * (col + 0.5);
    const cy = fy0 + cellH * (row + 0.5);
    out[i] = { left: cx - width / 2, top: cy - height / 2, width, height, z: 10 + i, turn: turn ? photoW / photoH : 0 };
  });
  return out;
}

const CORNERS = ["tl", "tr", "br", "bl"];
const polygon = (q) => `polygon(${CORNERS.map((k) => `${q[k][0]}% ${q[k][1]}%`).join(", ")})`;
// Kapak penceresini ürünün kendi kutusuna göre yazar (kırpma her üründe ayrı uygulanır).

function SlotItem({ entry, layout, onRemove, disabled, targeted }) {
  const flyRef = useRef(null);
  const controls = useAnimationControls();
  const reduced = useReducedMotion();
  const product = productById[entry.productId];
  const frame = layout;

  useLayoutEffect(() => {
    const element = flyRef.current;
    if (!element) return;
    if (!entry.from || reduced) {
      controls.start({ opacity: 1, scale: 1, x: 0, y: 0, transition: { duration: reduced ? 0 : 0.25 } });
      return;
    }
    const rect = element.getBoundingClientRect();
    const dx = entry.from.x - (rect.left + rect.width / 2);
    const dy = entry.from.y - (rect.top + rect.height / 2);
    // Üstten bakışta ürün kutuya yukarıdan düşer: uçarken büyür (kameraya yaklaşır), inerken küçülüp oturur.
    controls.set({ x: dx, y: dy, scale: 0.9, rotate: -20, opacity: 1 });
    controls.start({
      x: [dx, dx * 0.35, 0],
      y: [dy, dy * 0.35 - 40, 0],
      scale: [0.9, 1.45, 1],
      rotate: [-20, -6, 0],
      transition: { duration: 0.75, times: [0, 0.55, 1], ease: [0.3, 0.1, 0.25, 1] },
    }).then(() => controls.start({ scale: [1, 0.94, 1.02, 1], transition: { duration: 0.3 } }));
    // Sadece ilk yerleşmede uçar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      className={`bk-slot-item${targeted ? " is-target" : ""}`}
      data-uid={entry.uid}
      style={{ zIndex: layout.z }}
      initial={false}
      animate={{ left: `${frame.left}%`, top: `${frame.top}%`, width: `${frame.width}%`, height: `${frame.height}%` }}
      transition={{ type: "spring", stiffness: 140, damping: 20 }}
      exit={{ opacity: 0, scale: 0.4, y: -30, transition: { duration: 0.22 } }}
    >
      <motion.button ref={flyRef} type="button" className="bk-slot-button" initial={{ opacity: 0, scale: 0.6 }} animate={controls}
        onClick={() => onRemove(entry.uid)} disabled={disabled} aria-label={translate(currentLang(), "removeItem", { name: tr(product) })} title={disabled ? tr(product) : translate(currentLang(), "tapToRemove", { name: tr(product) })}>
        {/* Döndürülen üründe fotoğraf ve sos birlikte 90° çevrilir; kapladığı yer (en ↔ boy) bölmeye uyar. */}
        <span className={`bk-top-turn${layout.turn ? " is-turned" : ""}`}
          style={layout.turn ? { width: `${layout.turn * 100}%`, height: `${100 / layout.turn}%` } : undefined}>
          <img className="bk-top-photo" src={product.top} alt="" draggable="false" />
          <ItemDrizzle mask={product.topMask} sauces={(entry.sauces || []).map((id) => extraById[id]).filter(Boolean)} uid={entry.uid} />
        </span>
      </motion.button>
    </motion.div>
  );
}

// Sos dökülmesi: ürünün üstüne, ortadan dışa açılan dolgun bir spiral (üstten bakış). Her ürün kendi sosunu taşır.
// Çizgi üç katmandır: altta koyu gölge, ortada sosun rengi, üstte ince parlaklık. Ortada küçük bir sos birikintisi olur.
// Spiralin başlangıç açısı ve dalgası ürüne göre değişir; böylece her ürün elle dökülmüş gibi biraz farklı görünür.
function seedOf(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 9973;
  return h / 9973;
}

// Sos fotoğrafı (dökülmüş spiral) ürünün üstüne konur. Yeni dökülen sos ortadan dışa doğru açılan yumuşak kenarlı
// bir daireyle belirir: spiral ortadan başlayıp dışa doğru dökülür gibi. Birden çok sos farklı açıyla üst üste biner.
export const POUR = 0.75;
// Bir ürüne dökülen sos yalnızca ilk görünüşünde dökülerek gelir; yeniden çizimde (ör. kutu boyutu) tekrar etmez.
const poured = new Set();

function ItemDrizzle({ mask, sauces, uid }) {
  const reduced = useReducedMotion();
  const [fresh] = useState(() => new Set());
  if (!sauces.length) return null;
  const seed = seedOf(uid);
  return (
    <span className="bk-item-drizzle" style={{ "--mask": `url(${mask})` }} aria-hidden="true">
      {sauces.map((sauce, index) => {
        const key = `${uid}:${sauce.id}`;
        if (!poured.has(key)) { poured.add(key); fresh.add(key); }
        const pour = fresh.has(key) && !reduced;
        const angle = ((seed * 97 + index * 137) % 360);
        const size = 78 - index * 9;
        return (
          <motion.img key={sauce.id} className="bk-drizzle-photo" data-sauce={sauce.id} src={sauce.drizzle} alt="" draggable="false"
            style={{ width: `${size}%`, rotate: angle, "--r": pour ? "0%" : "75%" }}
            initial={pour ? { "--r": "0%", scale: 0.94 } : false}
            animate={{ "--r": "75%", scale: 1 }}
            transition={pour ? { "--r": { duration: POUR, ease: [0.25, 0.6, 0.35, 1] }, scale: { duration: POUR + 0.2, ease: "easeOut" } } : { duration: 0 }} />
        );
      })}
    </span>
  );
}

// Kırıntılar: her ürünün kenarına, kâğıdın üstüne birkaç küçük kırıntı düşer (ürünlerin altında kalır). Ürün yeni
// konduğunda yere oturduğu anda ortasından dışa saçılır; zaten kutudaysa yerinde durur. Konum ürünün kimliğinden
// türetilir, her çizimde aynı yerde kalır. Donut'ta kırıntı yerine renkli şeker serpintisi.
const CRUMB = {
  kruvasan: ["#e0a85a", "#b87432"], "tarcinli-rulo": ["#c98b4e", "#8a4f25"], muffin: ["#e2b469", "#4b2f5c"],
  "limonlu-kek": ["#f0d27a", "#c99a45"], cookie: ["#c98c4e", "#3d2416"], "meyveli-tart": ["#e2b06a", "#b8323c"],
  cupcake: ["#e8bd84", "#f3c6cf"], brownie: ["#4a2a1c", "#2e180f"], babka: ["#c98b4e", "#4a2a1c"],
  "cilekli-danish": ["#e0a85a", "#c23a48"], "san-sebastian": ["#7a4322", "#f1d9a6"], "fistikli-rulo": ["#d9a65c", "#8a9a3e"],
  "kakuleli-dugum": ["#d39a52", "#8a5a2c"], donut: ["sprinkles"],
};
const SPRINKLES = ["#e94b6a", "#f5c542", "#4cb6e8", "#7bc96f", "#ffffff", "#b07be0"];

function crumbsFor(entry, layout, floor) {
  const colors = CRUMB[entry.productId] || ["#d9a65c", "#a8703a"];
  const sprinkle = colors[0] === "sprinkles";
  let s = Math.floor(seedOf(entry.uid) * 1e6) + 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const count = 5 + Math.floor(rnd() * 5);
  const cx = layout.left + layout.width / 2;
  const cy = layout.top + layout.height / 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = rnd() * Math.PI * 2;
    const reach = 0.5 + rnd() * 0.16;
    // Çoğu ufacık, arada bir biraz daha iri parça.
    const size = sprinkle ? 0.75 + rnd() * 0.25 : 0.28 + rnd() ** 2 * 0.6;
    // Kâğıdın içinde kalır (kutunun duvarına ya da dışına düşmez).
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    return {
      key: i, cx, cy,
      left: clamp(cx + Math.cos(angle) * layout.width * reach, floor.x0, floor.x1),
      top: clamp(cy + Math.sin(angle) * layout.height * reach, floor.y0, floor.y1),
      size, rotate: rnd() * 180,
      color: sprinkle ? SPRINKLES[Math.floor(rnd() * SPRINKLES.length)] : colors[rnd() < 0.7 ? 0 : 1],
      shape: sprinkle ? "is-sprinkle" : rnd() < 0.5 ? "" : "is-flake",
      delay: rnd() * 0.12,
    };
  });
}

function Crumbs({ entry, layout, floor }) {
  const reduced = useReducedMotion();
  const [fresh] = useState(() => Boolean(entry.from) && !reduced);
  return crumbsFor(entry, layout, floor).map((c) => (
    <motion.span key={`${entry.uid}-${c.key}`} className={`bk-crumb ${c.shape}`} aria-hidden="true"
      style={{ width: `${c.size}%`, background: c.color, rotate: c.rotate, translate: "-50% -50%" }}
      initial={fresh ? { left: `${c.cx}%`, top: `${c.cy}%`, opacity: 0, scale: 0.3 } : false}
      animate={{ left: `${c.left}%`, top: `${c.top}%`, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={fresh ? { delay: 0.72 + c.delay, duration: 0.32, ease: [0.2, 0.7, 0.3, 1] } : { type: "spring", stiffness: 140, damping: 20 }} />
  ));
}

export default function BakeryBox({ box, items, ribbon, note = "", closed = false, onRemove, targetUid = null }) {
  const shown = box || boxById.orta;
  const geo = shown.geometry;
  const ribbonColor = ribbon?.color || "#7a1f2b";
  const reduced = useReducedMotion();
  // Kapanış: kapak yukarıdan (büyükten küçüğe) iner ve kutuya oturur; ürünler penceresinden görünür.
  // Oturunca kurdele ve fiyonk belirir.
  const [lidLanded, setLidLanded] = useState(false);
  useEffect(() => { if (!closed) setLidLanded(false); }, [closed]);

  const placed = box ? items.slice(0, box.capacity) : [];
  // Kırıntıların düşebileceği alan: yalnızca kahverengi kâğıt, kutunun pembe duvarlarından iyice içeride.
  const paper = box && (() => {
    const { tl, br } = box.geometry.floor;
    const m = (br[0] - tl[0]) * 0.075;
    return { x0: tl[0] + m, x1: br[0] - m, y0: tl[1] + m * box.geometry.aspect, y1: br[1] - m * box.geometry.aspect };
  })();
  const layouts = box ? boxLayout(box, placed).map((layout, i) => ({ entry: placed[i], layout })).filter((item) => item.layout) : [];

  return (
    <div className={`bk-box${box ? "" : " is-empty"}${closed ? " is-closed" : ""}`} style={{ aspectRatio: geo.aspect }}>
      <img className="bk-box-photo" src={shown.tray} alt="" draggable="false" />

      <div className="bk-crumbs" aria-hidden="true">
        <AnimatePresence>
          {layouts.map(({ entry, layout }) => <Crumbs key={entry.uid} entry={entry} layout={layout} floor={paper} />)}
        </AnimatePresence>
      </div>

      <div className="bk-items">
        <AnimatePresence>
          {layouts.map(({ entry, layout }) => (
            <SlotItem key={entry.uid} entry={entry} layout={layout} onRemove={onRemove} disabled={closed} targeted={entry.uid === targetUid} />
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {closed && (
          <motion.img key="lid" className="bk-box-photo bk-lid" src={shown.lid} alt="" draggable="false"
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 1.35, y: "-6%" }} animate={{ opacity: 1, scale: 1, y: "0%" }}
            exit={{ opacity: 0, scale: 1.2, transition: { duration: 0.2 } }}
            transition={reduced ? { duration: 0 } : { duration: 0.5, ease: [0.4, 0, 0.3, 1], opacity: { duration: 0.2 } }}
            onAnimationComplete={() => setLidLanded(true)} />
        )}
      </AnimatePresence>

      {closed && lidLanded && (
        <>
          <span className="bk-film" style={{ clipPath: polygon(geo.window) }} aria-hidden="true" />
          {/* Kurdele: fotoğraftaki kurdele ayrı katman. Şekli maske, rengi seçilen kurdele; üstteki gri ton görsel
              (hard-light) saten parlaklığını ve gölgesini verir. */}
          <motion.span className="bk-ribbon-photo" style={{ "--ribbon": ribbonColor, "--ribbon-mask": `url(${shown.ribbon})` }} aria-hidden="true"
            initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
            <span className="bk-ribbon-color" />
            <img className="bk-ribbon-shade" src={shown.ribbon} alt="" draggable="false" />
          </motion.span>
          {/* Not kartı: kese kâğıdı renginde, el yazısıyla; kutunun üstüne hafif eğik bırakılır. */}
          {note.trim() && (
            <motion.div className="bk-note-card" role="note" aria-label={translate(currentLang(), "noteAria")}
              initial={reduced ? false : { opacity: 0, y: "-40%", rotate: -16, scale: 1.25 }} animate={{ opacity: 1, y: "0%", rotate: -6, scale: 1 }}
              transition={{ delay: 0.55, type: "spring", stiffness: 180, damping: 16 }}>
              <span className="bk-note-hole" aria-hidden="true" />
              <p>{note.trim()}</p>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
