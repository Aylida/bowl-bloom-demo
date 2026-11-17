import { forwardRef, useId, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import BowlCluster from "./BowlCluster";
import SaucePour from "./SaucePour";
import { buildDollopLayout, buildProteinLayout, buildSeedLayout, buildToppingLayout } from "./bowlLayout";

// Hilal Polat'ın fotoğraflı kasesi: seramik kase + her malzemenin "plate" fotoğrafı.
// Katmanlar ve yerleşim onun BowlBuilder.js / bowlLayout.js dosyalarındaki gibidir.

export const BOWL_IMAGE = "/assets/bowl/web/bowl.webp";

// Katman sırası: taban > malzemeler > protein > meze > garnitür > sos > kenar gölgesi
const Z = { base: 10, topping: 20, protein: 40, meze: 50, garnish: 55, sauce: 60, shade: 90 };

const PhotoBowl = forwardRef(function PhotoBowl({ sel = {}, label = "Bowl görseli", className = "", ready = false }, ref) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { base, mezes = [], protein, extras = [], garnish = [], sauces = [] } = sel;
  // İki taban seçiliyse kase yarım yarım dolar: ilk taban solda, ikincisi sağda.
  const halves = sel.bases?.length === 2 && sel.bases.every((b) => b?.half) ? sel.bases : null;

  // Her garnitür seçili kaldığı sürece kasedeki yerini korur (Hilal'in BowlBuilder'ındaki gibi).
  const slotsRef = useRef({});
  const toppings = extras.filter((e) => e.photo?.plate);
  const slots = slotsRef.current;
  Object.keys(slots).forEach((id) => {
    if (!toppings.some((t) => t.id === id)) delete slots[id];
  });
  toppings.forEach((t) => {
    if (slots[t.id] !== undefined) return;
    const taken = Object.values(slots);
    let slot = 0;
    while (taken.includes(slot)) slot++;
    slots[t.id] = slot;
  });



  return (
    <div ref={ref} className={`pbowl-fit ${ready ? "is-ready" : ""} ${className}`} role="img" aria-label={label}>
      <div className="pbowl">
        <img className="pbowl-image" src={BOWL_IMAGE} alt="" draggable={false} />

        {/* TABAN */}
        <AnimatePresence>
          {halves &&
            [
              { b: halves[0], side: "left" },
              { b: halves[1], side: "right" },
            ].map(({ b, side }) => (
              <motion.div
                key={`${b.id}-${side}`}
                className="pbowl-base"
                style={{ zIndex: Z.base }}
                initial={{ opacity: 0, x: side === "left" ? -8 : 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <img className="pbowl-base-img is-half" src={b.half[side]} alt="" draggable={false} />
              </motion.div>
            ))}
          {!halves && base && (
            <motion.div
              key={base.id}
              className="pbowl-base"
              style={{ zIndex: Z.base }}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <img className={`pbowl-base-img is-${base.id}`} src={base.photo.plate} alt="" draggable={false} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* MALZEMELER (extra) */}
        <AnimatePresence>
          {toppings.map((t) => (
            <BowlCluster key={t.id} layout={buildToppingLayout(t.photo.plate, slots[t.id])} zIndex={Z.topping + slots[t.id]} />
          ))}
        </AnimatePresence>

        {/* PROTEİN */}
        <AnimatePresence mode="wait">
          {protein?.photo.plate && (
            <BowlCluster key={protein.id} layout={buildProteinLayout(protein.photo.plate, protein.id)} zIndex={Z.protein} />
          )}
        </AnimatePresence>

        {/* MEZE */}
        <AnimatePresence mode="sync">
          {mezes.map((m, i) => (
            <BowlCluster key={`meze-${m.id}`} layout={buildDollopLayout(m.photo.plate, i)} zIndex={Z.meze + i} />
          ))}
        </AnimatePresence>

        {/* GARNİTÜR: tohumlar en üste serpilir */}
        <AnimatePresence>
          {garnish.map((g, i) => (
            <BowlCluster key={`g-${g.id}`} layout={buildSeedLayout(g.photo.plate, i)} zIndex={Z.garnish + i} />
          ))}
        </AnimatePresence>

        {/* SOS: spiral çizerek dökülür */}
        {sauces.map((s, i) => (
          <SaucePour key={`sauce-${s.id}`} sauceId={`${uid}-${s.id}`} colors={s.pour} layerIndex={i} zIndex={Z.sauce + i} />
        ))}

        {base && <div className="pbowl-rim-shade" style={{ zIndex: Z.shade }} />}

        <div className="pbowl-drop-ring">Buraya bırak</div>
      </div>
    </div>
  );
});

export default PhotoBowl;

// Görsellerin kenarındaki yarı saydam haleyi temizleyen filtre (Hilal'in filtresi).
// Sayfada bir kez, hiç gizlenmeyen bir yerde durmalı; gizli bir SVG'deki filtre çalışmaz.
export function BowlFilters() {
  return (
    <svg className="pbowl-filters" aria-hidden="true">
      <filter id="bloom-piece-edge" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncA type="linear" slope="2.6" intercept="-1.1" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}
