// Kaydırma hareketleri: ekrana girince sade belirme ve üst şeritteki okuma çizgisi.
// "Hareketi azalt" ayarı açık olan ziyaretçilerde belirme çalışmaz (CSS de aynı ayarı dinler).
import { useEffect } from "react";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// .reveal ekrana girince .is-in alır.
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (reduced() || !("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("is-in"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -10% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

// Sayfanın ne kadarının okunduğunu --progress değişkenine yazar (üst şeritteki ince çizgi).
export function useProgress() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--progress", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
}
