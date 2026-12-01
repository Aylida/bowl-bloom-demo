import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { applyCatalog, boxSizes, extras, products } from "../data/products";
import { useLang } from "../lib/i18n";
import "./Loader.css";

// Açılış: yönetim panelindeki fiyat/stok bilgisi (/api/catalog) alınır ve sahnenin görselleri önceden indirilir.
// Bu sırada logolu bir yükleme ekranı ve ilerleme çubuğu görünür; bitince sahne yumuşakça açılır.
// Katalog alınamazsa (çevrimdışı, API yok) varsayılan fiyatlarla devam edilir; çok yavaş bir görsel de sahneyi
// 8 sn'den fazla bekletmez.

const phone = () => typeof window !== "undefined" && window.matchMedia?.("(max-width: 700px)").matches;
const sceneImages = () => [
  phone() ? "/assets/scene/bg-mobile.webp" : "/assets/scene/bg.webp",
  ...(phone() ? [] : ["/assets/scene/vitrin.webp"]),
  "/assets/scene/kasa.webp",
  ...boxSizes.map((box) => box.tray),
  ...extras.map((item) => item.photo),
  ...products.map((item) => item.photo),
];

const loadImage = (src) => new Promise((resolve) => {
  const img = new Image();
  img.onload = img.onerror = () => resolve();
  img.src = src;
  if (img.decode) img.decode().then(resolve, resolve);
});

async function loadCatalog() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch("/api/catalog", { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);
    if (res.ok && (res.headers.get("content-type") || "").includes("json")) applyCatalog(await res.json());
  } catch { /* varsayılan fiyatlarla devam */ }
}

export default function Loader({ children }) {
  const { t } = useLang();
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const images = sceneImages();
    const steps = images.length + 1;
    let done = 0;
    const tick = () => { done += 1; if (alive) setProgress(done / steps); };
    const all = Promise.all([loadCatalog().then(tick), ...images.map((src) => loadImage(src).then(tick))]);
    const minimum = new Promise((resolve) => setTimeout(resolve, 700)); // çok hızlı bağlantıda yanıp sönmesin
    const limit = new Promise((resolve) => setTimeout(resolve, 8000));
    Promise.all([Promise.race([all, limit]), minimum]).then(() => { if (alive) { setProgress(1); setTimeout(() => alive && setReady(true), 250); } });
    return () => { alive = false; };
  }, []);

  return (
    <>
      {ready && children}
      <AnimatePresence>
        {!ready && (
          <motion.div className="bk-loader" role="status" aria-live="polite" aria-label={t("loading")}
            initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.5 } }}>
            <img className="bk-loader-icon" src="/favicon.svg" alt="" />
            <p className="bk-loader-brand">Bakery Bloom</p>
            <span className="bk-loader-bar" aria-hidden="true"><i style={{ width: `${Math.round(progress * 100)}%` }} /></span>
            <p className="bk-loader-text">{t("loading")}…</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
