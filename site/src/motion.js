// Kaydırma hareketleri: ekrana girince belirme ve yumuşak paralaks.
// "Hareketi azalt" ayarı açık olan ziyaretçilerde hiçbiri çalışmaz (CSS de aynı ayarı dinler).
import { useEffect } from "react";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// .reveal (yazı) ve .reveal-img (fotoğraf perdesi) ekrana girince .is-in alır.
export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-img");
    if (reduced() || !("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("is-in"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -12% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

// [data-parallax="0.12"]: öğe, ekranın ortasına uzaklığıyla orantılı kayar.
// Ayrıca sayfanın ne kadarının okunduğunu --progress değişkenine yazar (üstteki ince çizgi).
export function useParallax() {
  useEffect(() => {
    const root = document.documentElement;
    const els = [...document.querySelectorAll("[data-parallax]")];
    const motion = !reduced();
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const max = root.scrollHeight - vh;
      root.style.setProperty("--progress", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
      if (!motion) return;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax);
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      }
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
