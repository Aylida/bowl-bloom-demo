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
        <ItemDrizzle product={product} sauces={(entry.sauces || []).map((id) => extraById[id]).filter(Boolean)} uid={entry.uid} />
      </motion.button>
    </motion.div>
  );
}

function Bow({ color }) {
  return (
    <svg className="bk-bow" viewBox="0 0 120 80" aria-hidden="true" focusable="false">
      <path d="M60 40 C40 10 8 10 10 34 C12 54 40 52 60 40Z" fill={color} />
      <path d="M60 40 C80 10 112 10 110 34 C108 54 80 52 60 40Z" fill={color} />
      <path d="M60 40 C42 22 22 22 22 34 C24 44 42 44 60 40Z" fill="#000" opacity=".13" />
      <path d="M60 40 C78 22 98 22 98 34 C96 44 78 44 60 40Z" fill="#000" opacity=".13" />
      <path d="M56 44 L40 76 L50 72 L56 78 Z M64 44 L80 76 L70 72 L64 78 Z" fill={color} />
      <rect x="52" y="32" width="16" height="16" rx="5" fill={color} />
      <rect x="52" y="32" width="16" height="16" rx="5" fill="#000" opacity=".15" />
      <path d="M20 26 Q32 18 46 30 M100 26 Q88 18 74 30" stroke="#fff" strokeWidth="2.5" fill="none" opacity=".35" strokeLinecap="round" />
    </svg>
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

// Düzgün (Arşimet) spirali: halkalar arası mesafe eşit, daire biçiminde. Birden çok sos aynı spirali döndürerek
// halkaların arasına yerleşir (2 sos: yarım tur, 3 sos: üçte bir tur), böylece çizgiler üst üste binmez.
function spiralPoints(w, h, seed, index, count) {
  const radius = Math.min(w, h) * 0.37;
  const turns = 3;
  const start = seed * Math.PI * 2 + (index * Math.PI * 2) / Math.max(1, count);
  const inner = radius * 0.06;
  const steps = 260;
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = start + t * turns * Math.PI * 2;
    const r = inner + (radius - inner) * t;
    pts.push([w / 2 + Math.cos(angle) * r, h / 2 + Math.sin(angle) * r]);
  }
  return pts;
}

const toPath = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");

function ItemDrizzle({ product, sauces, uid }) {
  const reduced = useReducedMotion();
  if (!sauces.length) return null;
  const w = 100 * product.topAspect;
  const h = 100;
  const seed = seedOf(uid);
  return (
    <svg className="bk-item-drizzle" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      {sauces.map((sauce, index) => {
        const pts = spiralPoints(w, h, seed, index, sauces.length);
        const d = toPath(pts);
        const [ex, ey] = pts[pts.length - 1];
        const draw = reduced ? { duration: 0 } : { duration: 0.85, ease: [0.3, 0.1, 0.3, 1], delay: 0.12 };
        const thick = sauces.length > 2 ? 2.6 : 3.2;
        return (
          <g key={sauce.id}>
            {/* Ortadaki birikinti dökmenin başladığı yer: önce o belirir (yalnızca ilk sosta). */}
            {index === 0 && <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={reduced ? { duration: 0 } : { duration: 0.25 }} style={{ transformOrigin: `${w / 2}px ${h / 2}px` }}>
              <circle cx={w / 2 + 0.7} cy={h / 2 + 1} r={thick * 1.4} fill={sauce.edge} opacity=".5" />
              <circle cx={w / 2} cy={h / 2} r={thick * 1.4} fill={sauce.color} />
              <ellipse cx={w / 2 - thick * 0.5} cy={h / 2 - thick * 0.45} rx={thick * 0.5} ry={thick * 0.3} fill="#fff" opacity=".55" />
            </motion.g>}
            <motion.path d={d} className="bk-drizzle-shade" stroke={sauce.edge} strokeWidth={thick + 1} transform="translate(.7 1)"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={draw} />
            <motion.path d={d} stroke={sauce.color} strokeWidth={thick}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={draw} />
            <motion.path d={d} className="bk-drizzle-gloss" strokeWidth={thick * 0.28} transform={`translate(${-thick * 0.18} ${-thick * 0.22})`}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={draw} />
            {/* Sosun bittiği yerde küçük bir damla */}
            <motion.circle cx={ex} cy={ey} r={thick * 0.62} fill={sauce.color} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={reduced ? { duration: 0 } : { delay: 0.9, duration: 0.15 }} />
          </g>
        );
      })}
    </svg>
  );
}

export default function BakeryBox({ box, items, ribbon, note = "", closed = false, onRemove, targetUid = null }) {
  const shown = box || boxById.orta;
  const geo = shown.geometry;
  const ribbonColor = ribbon?.color || "#7a1f2b";
  const reduced = useReducedMotion();
  // Kapanış: kapak yukarıdan (büyükten küçüğe) iner ve kutuya oturur; ürünler penceresinden görünür.
  // Oturunca kurdele çapraz bağlanır, fiyonk ortaya konur.
  const [lidLanded, setLidLanded] = useState(false);
  useEffect(() => { if (!closed) setLidLanded(false); }, [closed]);

  const placed = box ? items.slice(0, box.capacity) : [];
  const layouts = box ? boxLayout(box, placed).map((layout, i) => ({ entry: placed[i], layout })).filter((item) => item.layout) : [];
  // Kurdele: dikey bandın genişliği kutu genişliğine, yatay bandın yüksekliği kutu yüksekliğine göre yüzde.
  const band = 4.2;
  const bandY = band * geo.aspect;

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
          <svg className="bk-ribbon-layer" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <motion.g fill={ribbonColor} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <rect x={50 - band / 2} y="0" width={band} height="100" />
              <rect x="0" y={50 - bandY / 2} width="100" height={bandY} />
            </motion.g>
            <rect x={50 + band * 0.15} y="0" width={band * 0.35} height="100" fill="#000" opacity=".1" />
            <rect x="0" y={50 + bandY * 0.15} width="100" height={bandY * 0.35} fill="#000" opacity=".1" />
          </svg>
          <motion.div className="bk-bow-wrap" style={{ left: "50%", top: "50%" }}
            initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 12 }}>
            <Bow color={ribbonColor} />
          </motion.div>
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
