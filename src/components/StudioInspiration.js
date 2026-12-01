import LoadingImage from "./loading/LoadingImage";
import React from "react";
import { motion } from "framer-motion";
import { studioReveal, useStudioReducedMotion } from "../hooks/useStudioMotion";
import { FiArrowRight } from "react-icons/fi";
import { inspiration } from "../data/siteContent";
import SectionDivider from "./shared/SectionDivider";

const bowls = [
  { presetId: "fresh-green", name: "Fresh & Green", image: "fresh-green.webp", description: "Hafif, taze ve dengeli.", width: 724, height: 661, contents: { base: "Karışık Yeşillik", protein: "Falafel", toppings: "Avokado, Kırmızı Fasulye, Çeri Domates, Brokoli, Turşu" } },
  { presetId: "protein-boost", name: "Protein Boost", image: "protein-boost.webp", description: "Doyurucu ve güçlü.", width: 725, height: 724, contents: { base: "Kinoa", protein: "Izgara Tavuk Göğsü", toppings: "Kırmızı Fasulye, Brokoli, Izgara Kabak, Karamelize Soğan, Avokado" } },
  { presetId: "color-pop", name: "Color Pop", image: "color-pop.webp", description: "Renkli, enerjik ve lezzet dolu.", width: 708, height: 693, contents: { base: "Beyaz Pirinç", protein: "Izgara Somon", toppings: "Turp, Kırmızı Fasulye, Izgara Kabak, Bebek Mısır, Çeri Domates" } },
];

function InspirationCard({ bowl, onSelectPreset }) {
  return (
    <article className="studio-inspiration-card">
      <a className="studio-inspiration-card-link" href={`/?preset=${encodeURIComponent(bowl.presetId)}`} data-bowl-preset={bowl.presetId} onClick={(event) => {
        if (!onSelectPreset || event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onSelectPreset(bowl.presetId);
      }} aria-label={`${bowl.name}: demoda aç`} aria-describedby={`${bowl.presetId}-contents`}>
        <div className="studio-inspiration-image">
          <LoadingImage src={`/assets/bowl/web/${bowl.image}`} alt={`${bowl.name} salata kasesi`} width={bowl.width} height={bowl.height} loading="lazy" decoding="async" draggable={false} />
        </div>
        <div className="studio-inspiration-card-info">
          <div><h3>{bowl.name}</h3><p>{bowl.description}</p></div>
          <span className="studio-inspiration-link" aria-hidden="true"><FiArrowRight /></span>
        </div>
        <div className="studio-inspiration-contents" id={`${bowl.presetId}-contents`}>
          <h4>İçindekiler</h4>
          <dl>
            <div><dt>Taban</dt><dd>{bowl.contents.base}</dd></div>
            <div><dt>Protein</dt><dd>{bowl.contents.protein}</dd></div>
            <div><dt>Malzemeler</dt><dd>{bowl.contents.toppings}</dd></div>
          </dl>
        </div>
      </a>
    </article>
  );
}

export default function StudioInspiration({ presetError = "", onSelectPreset }) {
  const reducedMotion = useStudioReducedMotion();

  return (
    <section className="studio-inspiration" id="studio-inspiration"
      aria-labelledby="studio-inspiration-title">
      <div className="studio-inspiration-inner">
        <SectionDivider className="studio-inspiration-divider-top" />
        <header className="studio-inspiration-heading">
          <motion.p className="studio-inspiration-eyebrow" {...studioReveal(reducedMotion)}>{inspiration.eyebrow}</motion.p>
          <motion.h2 id="studio-inspiration-title" {...studioReveal(reducedMotion, 0.05)}>{inspiration.title}</motion.h2>
          <motion.p {...studioReveal(reducedMotion, 0.15)}>{inspiration.text}</motion.p>
        </header>
        {presetError && <p className="studio-inspiration-preset-error" role="alert">{presetError}</p>}
        <div className="studio-inspiration-grid">
          {bowls.map((bowl, index) => (
            <motion.div className="studio-inspiration-card-reveal" key={bowl.name} {...studioReveal(reducedMotion, index * 0.1)}>
              <InspirationCard bowl={bowl} onSelectPreset={onSelectPreset} />
            </motion.div>
          ))}
        </div>
        <SectionDivider className="studio-inspiration-divider-bottom" />
      </div>
    </section>
  );
}
