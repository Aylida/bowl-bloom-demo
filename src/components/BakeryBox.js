import React, { useLayoutEffect, useRef, useState, useEffect } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { boxById, extraById, productById } from "../data/products";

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
    let width = product.sizeCm * perCm;
    let height = (width / product.topAspect) * aspect;
    const fit = Math.min(1, (cellW * SPREAD) / width, (cellH * SPREAD) / height);
    width *= fit;
    height *= fit;
    const cx = fx0 + cellW * (col + 0.5);
    const cy = fy0 + cellH * (row + 0.5);
    out[i] = { left: cx - width / 2, top: cy - height / 2, width, height, z: 10 + i };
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
        onClick={() => onRemove(entry.uid)} disabled={disabled} aria-label={`${product.name} kutudan çıkar`} title={disabled ? product.name : `${product.name} — çıkarmak için dokun`}>
        <img className="bk-top-photo" src={product.top} alt="" draggable="false" />
        <ItemDrizzle mask={product.topMask} sauces={(entry.sauces || []).map((id) => extraById[id]).filter(Boolean)} uid={entry.uid} />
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
          <motion.img key={sauce.id} className="bk-drizzle-photo" src={sauce.drizzle} alt="" draggable="false"
            style={{ width: `${size}%`, rotate: angle, "--r": pour ? "0%" : "75%" }}
            initial={pour ? { "--r": "0%", scale: 0.94 } : false}
            animate={{ "--r": "75%", scale: 1 }}
            transition={pour ? { "--r": { duration: POUR, ease: [0.25, 0.6, 0.35, 1] }, scale: { duration: POUR + 0.2, ease: "easeOut" } } : { duration: 0 }} />
        );
      })}
    </span>
  );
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
  const layouts = box ? boxLayout(box, placed).map((layout, i) => ({ entry: placed[i], layout })).filter((item) => item.layout) : [];

  return (
    <div className={`bk-box${box ? "" : " is-empty"}${closed ? " is-closed" : ""}`} style={{ aspectRatio: geo.aspect }}>
      <img className="bk-box-photo" src={shown.tray} alt="" draggable="false" />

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
            <motion.div className="bk-note-card" role="note" aria-label="Not kartı"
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
