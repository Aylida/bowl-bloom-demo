import { useSyncExternalStore } from "react";
import { useScroll, useSpring, useTransform } from "framer-motion";

const preference = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const subscribe = (callback) => {
  const media = preference();
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const snapshot = () => preference().matches;

// Unlike the installed Motion hook, this also responds to a live preference change.
export function useStudioReducedMotion() {
  return useSyncExternalStore(subscribe, snapshot, () => true);
}

export function useStudioParallax(ref) {
  const reduced = useStudioReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return useTransform(progress, (value) => reduced ? 0 : (value - 0.5) * 10);
}

export function studioReveal(reduced, delay = 0) {
  return {
    "data-studio-reveal": "",
    initial: reduced ? false : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: reduced ? 0 : 0.6, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] },
  };
}
