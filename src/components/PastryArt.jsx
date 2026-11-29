import React, { useId, useState } from "react";

// Ürünlerin üstten görünüm illüstrasyonları (viewBox 0 0 100 100).
// Ürün fotoğrafı (public/assets/products/<id>.webp) varsa o gösterilir; yoksa bu geçici çizim.
const failedPhotos = new Set();
const loadedPhotos = new Set();

const dots = (points, r, fill, opacity = 1) => points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={fill} opacity={opacity} />);
const ringPoints = (count, radius, cx = 50, cy = 50, jitter = 0) => Array.from({ length: count }, (_, i) => {
  const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.21;
  const r = radius + ((i * 7) % 5 - 2) * jitter;
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
});
const scatter = [[38, 34], [58, 30], [66, 46], [44, 52], [30, 58], [56, 64], [70, 60], [42, 70], [62, 40], [34, 44]];

function Croissant({ id, drizzle }) {
  return <g>
    <defs><radialGradient id={`${id}c`} cx="50%" cy="35%" r="70%"><stop offset="0" stopColor="#f4c071" /><stop offset=".6" stopColor="#d68a3c" /><stop offset="1" stopColor="#a75f25" /></radialGradient></defs>
    <path d="M12 62 C10 40 30 22 50 22 C70 22 90 40 88 62 C80 54 72 52 66 56 C60 48 40 48 34 56 C28 52 20 54 12 62Z" fill={`url(#${id}c)`} />
    {[[30, 31, 26, 52], [41, 25, 39, 49], [50, 23, 50, 48], [59, 25, 61, 49], [70, 31, 74, 52]].map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + (i - 2) * 2} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#9a5420" strokeWidth="1.6" fill="none" opacity=".55" />)}
    <path d="M20 40 Q50 18 80 40" stroke="#fde2ad" strokeWidth="2.5" fill="none" opacity=".5" strokeLinecap="round" />
    {drizzle && <path d="M22 44 L34 36 L42 46 L52 34 L60 46 L70 36 L78 46" stroke={drizzle} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </g>;
}

function PainChoc({ id }) {
  return <g>
    <defs><linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efb565" /><stop offset="1" stopColor="#b56d2b" /></linearGradient></defs>
    <rect x="16" y="26" width="68" height="48" rx="12" fill={`url(#${id}p)`} />
    {[36, 50, 64].map((x) => <path key={x} d={`M${x} 28 Q${x - 3} 50 ${x} 72`} stroke="#94511d" strokeWidth="1.6" fill="none" opacity=".5" />)}
    <rect x="18" y="38" width="7" height="8" rx="2" fill="#3d1f12" /><rect x="75" y="54" width="7" height="8" rx="2" fill="#3d1f12" />
    <path d="M22 32 H78" stroke="#fde2ad" strokeWidth="2.5" opacity=".5" strokeLinecap="round" />
  </g>;
}

function Roll({ id, glaze }) {
  let d = "M50 50";
  for (let i = 0; i < 46; i += 1) {
    const a = i * 0.5;
    const r = 2 + i * 0.68;
    d += ` L${50 + Math.cos(a) * r} ${50 + Math.sin(a) * r}`;
  }
  return <g>
    <defs><radialGradient id={`${id}r`}><stop offset="0" stopColor="#d99555" /><stop offset="1" stopColor="#a8622a" /></radialGradient></defs>
    <circle cx="50" cy="50" r="36" fill={`url(#${id}r)`} />
    <path d={d} stroke="#6e3816" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity=".75" />
    {glaze && <path d="M28 36 Q40 30 50 40 T72 38 M30 62 Q44 56 54 66 T74 60" stroke={glaze} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".92" />}
  </g>;
}

function Bun({ id, seeds }) {
  return <g>
    <defs><radialGradient id={`${id}b`} cx="42%" cy="38%"><stop offset="0" stopColor="#f6cf86" /><stop offset=".7" stopColor="#d99446" /><stop offset="1" stopColor="#b56e2c" /></radialGradient></defs>
    <ellipse cx="50" cy="50" rx="36" ry="33" fill={`url(#${id}b)`} />
    <ellipse cx="42" cy="40" rx="14" ry="8" fill="#fff3d6" opacity=".35" />
    {dots(scatter, 1.4, seeds)}
  </g>;
}

function Ring({ base, seeds }) {
  return <g>
    <circle cx="50" cy="50" r="30" stroke={base} strokeWidth="17" fill="none" />
    <circle cx="50" cy="50" r="30" stroke="#c98446" strokeWidth="4" fill="none" opacity=".45" transform="rotate(20 50 50)" strokeDasharray="20 14" />
    {dots(ringPoints(26, 30, 50, 50, 1.6), 1.3, seeds)}
    {dots(ringPoints(18, 24, 50, 50, 1), 1.1, seeds, .9)}
    {dots(ringPoints(18, 36, 50, 50, 1), 1.1, seeds, .9)}
  </g>;
}

function Eclair({ id, glaze }) {
  return <g transform="rotate(-24 50 50)">
    <defs><linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9ae63" /><stop offset="1" stopColor="#b06a2a" /></linearGradient></defs>
    <rect x="10" y="34" width="80" height="32" rx="16" fill={`url(#${id}e)`} />
    <rect x="14" y="37" width="72" height="22" rx="11" fill={glaze} />
    <path d="M22 42 H70" stroke="#fff" strokeWidth="2" opacity=".25" strokeLinecap="round" />
    <path d="M26 54 L34 46 M44 54 L52 46 M62 54 L70 46" stroke="#f3e6d2" strokeWidth="1.6" opacity=".7" strokeLinecap="round" />
  </g>;
}

function Tart({ id, fruit, cream = "#f7e7c2", meringue }) {
  const scallop = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return <circle key={i} cx={50 + Math.cos(a) * 36} cy={50 + Math.sin(a) * 36} r="6.5" fill="#d79a52" />;
  });
  return <g>
    {scallop}
    <circle cx="50" cy="50" r="36" fill="#d18d45" />
    <circle cx="50" cy="50" r="29" fill={cream} />
    {fruit && ringPoints(9, 18).concat(ringPoints(5, 8), [[50, 50]]).map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="5.6" fill={fruit} /><circle cx={x - 1.6} cy={y - 1.6} r="1.4" fill="#fff" opacity=".35" /></g>)}
    {meringue && ringPoints(8, 17).concat([[50, 50]]).map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="6" fill="#fbf3e4" /><circle cx={x + 1.4} cy={y + 1.2} r="3.4" fill="#d9a35b" opacity=".55" /></g>)}
    <circle cx="50" cy="50" r="29" fill={`url(#${id}g)`} />
    <defs><radialGradient id={`${id}g`} cx="35%" cy="30%"><stop offset="0" stopColor="#fff" stopOpacity=".3" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
  </g>;
}

function Slice() {
  return <g>
    <path d="M50 14 L84 78 Q50 90 16 78Z" fill="#f3dcae" />
    <path d="M50 14 L84 78 Q50 90 16 78Z" fill="none" stroke="#7a3b12" strokeWidth="1" opacity=".3" />
    <path d="M16 78 Q50 90 84 78 L80 70 Q50 80 20 70Z" fill="#5a2a10" />
    <path d="M30 56 Q40 50 48 58 T66 56" stroke="#e9c78a" strokeWidth="3" fill="none" opacity=".7" strokeLinecap="round" />
    <path d="M44 32 Q50 30 56 36" stroke="#fff" strokeWidth="2.4" fill="none" opacity=".4" strokeLinecap="round" />
  </g>;
}

function Brownie() {
  return <g>
    <rect x="18" y="18" width="64" height="64" rx="7" fill="#4b2716" />
    <rect x="22" y="22" width="56" height="56" rx="5" fill="#5e321c" />
    <path d="M28 40 L42 34 L50 44 L64 36 M30 62 L44 56 L58 66 L72 58" stroke="#3a1c0e" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".85" />
    <path d="M30 30 H52" stroke="#8a5a3c" strokeWidth="2" opacity=".5" strokeLinecap="round" />
    {[[60, 50], [36, 70], [70, 70]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="4" ry="2.6" fill="#c9a06a" transform={`rotate(${i * 40} ${x} ${y})`} />)}
  </g>;
}

function Donut({ id, glaze }) {
  const sprinkleColors = ["#fff", "#7ac0d8", "#f4d35e", "#8ccf8a", "#e85d75"];
  return <g>
    <defs><radialGradient id={`${id}d`}><stop offset=".3" stopColor="#c57b38" /><stop offset="1" stopColor="#d99a55" /></radialGradient></defs>
    <circle cx="50" cy="50" r="38" fill={`url(#${id}d)`} />
    <path d="M50 16 C66 14 82 26 84 44 C88 58 80 76 64 82 C52 88 30 84 22 70 C12 56 16 34 30 24 C36 19 43 16 50 16Z" fill={glaze} />
    <circle cx="50" cy="50" r="12" fill="#c57b38" /><circle cx="50" cy="50" r="9" fill="var(--hole, #f4ebdb)" />
    {ringPoints(22, 26, 50, 50, 2.4).map(([x, y], i) => <rect key={i} x={x - 3} y={y - 0.9} width="6" height="1.8" rx=".9" fill={sprinkleColors[i % 5]} transform={`rotate(${i * 47} ${x} ${y})`} />)}
  </g>;
}

function Cookie() {
  return <g>
    <path d="M50 13 C70 12 88 28 87 50 C88 70 70 88 50 87 C30 88 12 72 13 50 C12 30 28 14 50 13Z" fill="#cf9150" />
    <path d="M50 18 C67 17 82 31 82 50" stroke="#e8b877" strokeWidth="3" fill="none" opacity=".6" strokeLinecap="round" />
    {[[36, 34], [58, 28], [70, 48], [46, 52], [30, 60], [58, 66], [72, 70], [40, 76]].map(([x, y], i) => <path key={i} d={`M${x - 3.6} ${y + 1} Q${x} ${y - 4.5} ${x + 3.6} ${y + 1} Q${x} ${y + 4} ${x - 3.6} ${y + 1}Z`} fill="#3d1f12" />)}
  </g>;
}

function Powder() {
  return <g>
    <path d="M50 18 C68 18 82 32 82 50 C82 68 68 82 50 82 C32 82 18 68 18 50 C18 32 32 18 50 18Z" fill="#f1dcb7" />
    <circle cx="50" cy="50" r="30" fill="#fffaf1" opacity=".85" />
    {dots(scatter, 1.1, "#fff")}
    {dots(scatter.map(([x, y]) => [100 - x, y + 3]), .9, "#e9d3ad", .8)}
  </g>;
}

function Macaron({ shell }) {
  return <g>
    {Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return <circle key={i} cx={50 + Math.cos(a) * 30} cy={50 + Math.sin(a) * 30} r="4.2" fill={shell} />;
    })}
    <circle cx="50" cy="50" r="30" fill={shell} />
    <circle cx="50" cy="50" r="30" fill="#000" opacity=".06" />
    <circle cx="50" cy="50" r="26" fill={shell} />
    <ellipse cx="42" cy="40" rx="12" ry="7" fill="#fff" opacity=".35" />
  </g>;
}

function Muffin() {
  return <g>
    {Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return <line key={i} x1="50" y1="50" x2={50 + Math.cos(a) * 40} y2={50 + Math.sin(a) * 40} stroke="#e4d6c2" strokeWidth="5" />;
    })}
    <circle cx="50" cy="50" r="40" fill="none" stroke="#efe4d3" strokeWidth="3" />
    <path d="M50 20 C66 18 80 30 80 48 C82 66 66 80 50 80 C32 82 18 66 20 50 C18 32 34 20 50 20Z" fill="#d79d58" />
    <path d="M36 36 Q50 26 64 36" stroke="#f0c582" strokeWidth="4" fill="none" opacity=".6" strokeLinecap="round" />
    {[[40, 44], [58, 40], [64, 58], [44, 62], [52, 52], [32, 54]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="4" fill="#3f3a72" /><circle cx={x - 1.2} cy={y - 1.2} r="1" fill="#fff" opacity=".4" /></g>)}
  </g>;
}

const ART = { croissant: Croissant, painChoc: PainChoc, roll: Roll, bun: Bun, ring: Ring, eclair: Eclair, tart: Tart, slice: Slice, brownie: Brownie, donut: Donut, cookie: Cookie, powder: Powder, macaron: Macaron, muffin: Muffin };

export default function PastryArt({ product, className = "" }) {
  const rawId = useId();
  const [photoState, setPhotoState] = useState(() => (failedPhotos.has(product.photo) ? "failed" : loadedPhotos.has(product.photo) ? "ready" : "loading"));
  const id = `p${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const Art = ART[product.art.kind];
  const drawing = (
    <svg className={`pastry-art ${className}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {Art ? <Art id={id} {...product.art} /> : null}
    </svg>
  );
  if (!product.photo || photoState === "failed") return drawing;
  // Fotoğraf yüklenene kadar çizim görünür; yüklenince fotoğraf yerine geçer, hata olursa çizim kalır.
  return (
    <span className={`pastry-art-frame ${className}`}>
      {photoState !== "ready" && drawing}
      <img className={`pastry-art pastry-photo${photoState === "ready" ? "" : " is-loading"}`} src={product.photo} alt="" draggable="false"
        onLoad={() => { loadedPhotos.add(product.photo); setPhotoState("ready"); }}
        onError={() => { failedPhotos.add(product.photo); setPhotoState("failed"); }} />
    </span>
  );
}

