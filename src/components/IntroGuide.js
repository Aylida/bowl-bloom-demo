import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowLeft, FiArrowRight, FiCheck } from "react-icons/fi";
import { useLang } from "../lib/i18n";

// İlk açılış rehberi: dört adımda sahnenin ilgili bölümünü aydınlatır (geri kalanı kararır) ve yanında kısa bir
// açıklama kartı gösterir. Bir kez görülünce bu cihazda tekrar açılmaz; "?" düğmesiyle istenince yeniden açılır.

const SEEN_KEY = "bk-intro-seen";
export const introSeen = () => { try { return window.localStorage?.getItem(SEEN_KEY) === "1"; } catch { return true; } };
const markSeen = () => { try { window.localStorage?.setItem(SEEN_KEY, "1"); } catch { /* gizli sekme vb. */ } };

const STEPS = [
  { target: ".bk-shelf-art, .bk-shelf-item .bk-tag", title: "step1Title", text: "step1" },
  { target: ".bk-box-spot", title: "step2Title", text: "step2" },
  { target: ".bk-extras", title: "step3Title", text: "step3" },
  { target: ".bk-bar-cta", title: "step4Title", text: "step4" },
];
const PAD = 10;

// Seçiciye uyan tüm öğeleri kapsayan dikdörtgen (vitrindeki tüm ürünler gibi).
const unionRect = (selector) => {
  const rects = [...document.querySelectorAll(selector)].map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height);
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left)) - PAD;
  const top = Math.min(...rects.map((r) => r.top)) - PAD;
  const right = Math.max(...rects.map((r) => r.right)) + PAD;
  const bottom = Math.max(...rects.map((r) => r.bottom)) + PAD;
  return { left, top, width: right - left, height: bottom - top, right, bottom };
};

export default function IntroGuide({ open, onClose }) {
  const { t } = useLang();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState(null);
  const measure = useCallback(() => setRect(unionRect(STEPS[step].target)), [step]);
  useLayoutEffect(() => { if (open) measure(); }, [open, measure]);
  useEffect(() => {
    if (!open) return undefined;
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => { window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); };
  }, [open, measure]);
  useEffect(() => { if (open) setStep(0); }, [open]);
  const finish = () => { markSeen(); onClose(); };
  useEffect(() => {
    if (!open) return undefined;
    const key = (event) => {
      if (event.key === "Escape") finish();
      if (event.key === "ArrowRight") setStep((s) => Math.min(STEPS.length - 1, s + 1));
      if (event.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Kart: aydınlatılan alanın altına sığıyorsa altına, yoksa üstüne; yatayda alana ortalı, ekran içinde kalır.
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = Math.min(320, vw - 24);
  const cardH = 190;
  let cardTop = vh / 2 - cardH / 2;
  let cardLeft = vw / 2 - cardW / 2;
  if (rect) {
    cardTop = rect.bottom + 14 + cardH < vh ? rect.bottom + 14 : Math.max(12, rect.top - 14 - cardH);
    if (rect.height > vh * 0.6) cardTop = vh - cardH - 16;
    cardLeft = Math.min(vw - cardW - 12, Math.max(12, rect.left + rect.width / 2 - cardW / 2));
  }
  const last = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="bk-intro" role="dialog" aria-modal="true" aria-label={t("introTitle")}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {rect && (
            <motion.span className="bk-intro-spot" aria-hidden="true"
              initial={false} animate={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
              transition={{ type: "spring", stiffness: 220, damping: 28 }} />
          )}
          <motion.div key={step} className="bk-intro-card" style={{ top: cardTop, left: cardLeft, width: cardW }}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <p className="bk-intro-kicker">{t("introTitle")} · {step + 1}/{STEPS.length}</p>
            <h2>{t(STEPS[step].title)}</h2>
            <p>{t(STEPS[step].text)}</p>
            <div className="bk-intro-actions">
              <button type="button" className="bk-intro-skip" onClick={finish}>{t("introSkip")}</button>
              <span className="bk-intro-dots" aria-hidden="true">{STEPS.map((_, i) => <i key={i} className={i === step ? "is-on" : ""} />)}</span>
              {step > 0 && <button type="button" className="bk-intro-back" onClick={() => setStep(step - 1)} aria-label={t("introBack")}><FiArrowLeft aria-hidden="true" /></button>}
              <button type="button" className="bk-intro-next" onClick={() => (last ? finish() : setStep(step + 1))} autoFocus>
                {last ? <>{t("introStart")} <FiCheck aria-hidden="true" /></> : <>{t("introNext")} <FiArrowRight aria-hidden="true" /></>}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
