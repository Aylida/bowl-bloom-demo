// Görseller için küçük yardımcılar: tohumlu rastgele sayı ve SVG yolları.
// Aynı malzeme her seferinde aynı şekilde çizilsin diye rastgelelik tohumludur.

export function rng(seed) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f = (n) => Math.round(n * 10) / 10;

export const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];

export function inDisc(rand, cx, cy, rx, ry = rx) {
  const a = rand() * Math.PI * 2;
  const r = Math.sqrt(rand());
  return [cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry];
}

const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

export function blobPath(cx, cy, r, rand, n = 9, wobble = 0.22) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 - wobble / 2 + rand() * wobble);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M${f(m0[0])},${f(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q${f(p[0])},${f(p[1])} ${f(m[0])},${f(m[1])}`;
  }
  return d + "Z";
}

export function smoothOpen(points) {
  let d = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const m = mid(points[i], points[i + 1]);
    d += ` Q${f(points[i][0])},${f(points[i][1])} ${f(m[0])},${f(m[1])}`;
  }
  const last = points[points.length - 1];
  return d + ` L${f(last[0])},${f(last[1])}`;
}

export const leafPath = (w, h) => `M${-w},0 Q0,${-h} ${w},0 Q0,${h} ${-w},0Z`;
