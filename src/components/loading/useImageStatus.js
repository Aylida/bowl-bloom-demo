import { useCallback, useLayoutEffect, useState } from "react";

// A failure timeout bounds stalled requests, never delays successful images.
// Lazy images start their timeout only when the browser can request them nearby.
export default function useImageStatus(src, ref, lazy = false) {
  const [result, setResult] = useState({ src, state: "loading" });
  const status = result.src === src ? result.state : "loading";
  const settle = useCallback((state) => setResult((current) => current.src === src && current.state === state ? current : { src, state }), [src]);
  useLayoutEffect(() => {
    const image = ref.current;
    if (!image || status !== "loading") return undefined;
    if (image.complete && image.naturalWidth > 0) { settle("ready"); return undefined; }
    if (image.complete && image.currentSrc && !image.naturalWidth) { settle("error"); return undefined; }
    let timer;
    let observer;
    const start = () => { if (!timer) timer = setTimeout(() => settle("error"), 30000); };
    if (lazy && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { start(); observer.disconnect(); } }, { rootMargin: "600px" });
      observer.observe(image);
    } else start();
    return () => { clearTimeout(timer); observer?.disconnect(); };
  }, [src, status, ref, lazy, settle]);
  return { status, onLoad: () => settle("ready"), onError: () => settle("error") };
}
