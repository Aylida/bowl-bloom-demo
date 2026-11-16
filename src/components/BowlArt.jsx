import { useId } from "react";
import { rng, f, pick, inDisc, blobPath, smoothOpen, leafPath } from "../lib/geom";

// Üstten görünen bowl. Seçilen her malzeme kendi yerine çizilir:
// baz zemini kaplar, 3 meze üst yayda, extralar yanlarda, protein altta,
// garnitür / sos / baharat en üstte dağılır.

const MEZE_SLOTS = [
  [91, 109],
  [150, 78],
  [209, 109],
];
const PROTEIN = [150, 204];
const EXTRA_POS = { parmesan: [72, 170], avokado: [228, 170], burrata: [150, 140] };

export default function BowlArt({ sel = {}, className = "", label }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { base, mezes = [], protein, extras = [], garnish = [], sauces = [], spices = [] } = sel;
  const id = (s) => `${uid}-${s}`;

  return (
    <svg viewBox="0 0 300 300" className={`bowl ${className}`} role="img" aria-label={label || "Bowl görseli"}>
      <defs>
        <radialGradient id={id("rim")} cx="50%" cy="42%" r="58%">
          <stop offset="72%" stopColor="#f3ede2" />
          <stop offset="100%" stopColor="#d8ccb7" />
        </radialGradient>
        <radialGradient id={id("well")} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fcfaf5" />
          <stop offset="100%" stopColor="#e7dfd0" />
        </radialGradient>
        <radialGradient id={id("inset")} cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="#3b2a14" stopOpacity="0" />
          <stop offset="100%" stopColor="#3b2a14" stopOpacity=".26" />
        </radialGradient>
        <radialGradient id={id("burrata")} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ece2cc" />
        </radialGradient>
        <clipPath id={id("clip")}>
          <circle cx="150" cy="150" r="119" />
        </clipPath>
        <clipPath id={id("left")}>
          <rect x="0" y="0" width="150" height="300" />
        </clipPath>
        <clipPath id={id("right")}>
          <rect x="150" y="0" width="150" height="300" />
        </clipPath>
      </defs>

      <ellipse cx="150" cy="158" rx="141" ry="139" fill="#3b2a14" opacity=".12" />
      <circle cx="150" cy="150" r="142" fill={`url(#${id("rim")})`} />
      <circle cx="150" cy="150" r="141" fill="none" stroke="#cdbfa8" strokeWidth="1.5" />
      <circle cx="150" cy="150" r="120" fill={`url(#${id("well")})`} />

      <g clipPath={`url(#${id("clip")})`}>
        {base && <Base key={base.id} id={base.id} left={id("left")} right={id("right")} />}
        {mezes.map((m, i) => (
          <Meze key={m.id} item={m} slot={i} />
        ))}
        {extras.map((e) => (
          <Extra key={e.id} item={e} gradient={id("burrata")} />
        ))}
        {protein && <Protein key={protein.id} item={protein} />}
        {garnish.map((g) => (
          <Garnish key={g.id} item={g} />
        ))}
        {sauces.map((s, i) => (
          <Sauce key={s.id} item={s} index={i} />
        ))}
        {spices.map((s) => (
          <Spice key={s.id} item={s} />
        ))}
        <circle cx="150" cy="150" r="120" fill={`url(#${id("inset")})`} pointerEvents="none" />
      </g>
      <circle cx="150" cy="150" r="120" fill="none" stroke="#d4c7b0" strokeWidth="2" />
    </svg>
  );
}

/* ---------- Baz ---------- */

function Base({ id, left, right }) {
  if (id === "rice") return <g className="pop-soft"><Rice /></g>;
  if (id === "salad") return <g className="pop-soft"><Salad /></g>;
  if (id === "burrito") return <g className="pop-soft"><Tortilla /></g>;
  return (
    <g className="pop-soft">
      <g clipPath={`url(#${left})`}><Rice /></g>
      <g clipPath={`url(#${right})`}><Salad /></g>
      <path d="M150,30 C143,90 157,210 150,270" stroke="#3b2a14" strokeOpacity=".12" strokeWidth="3" fill="none" />
    </g>
  );
}

function Rice() {
  const r = rng("rice");
  const grains = [];
  for (let i = 0; i < 170; i++) {
    const [x, y] = inDisc(r, 150, 150, 120);
    grains.push(
      <ellipse key={i} cx={f(x)} cy={f(y)} rx="3.7" ry="1.6" transform={`rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})`} />
    );
  }
  return (
    <g>
      <circle cx="150" cy="150" r="120" fill="#f4ecdb" />
      <g fill="#fffdf7" stroke="#ddd1b8" strokeWidth=".6">{grains}</g>
    </g>
  );
}

function Salad() {
  const r = rng("salad");
  const shades = ["#5f9444", "#86b85c", "#a3c971", "#4b7c37", "#6fa64b", "#93c066"];
  const leaves = [];
  for (let i = 0; i < 54; i++) {
    const [x, y] = inDisc(r, 150, 150, 122);
    const w = 11 + r() * 10;
    const h = 6 + r() * 5;
    leaves.push(
      <g key={i} transform={`translate(${f(x)} ${f(y)}) rotate(${Math.round(r() * 180)})`}>
        <path d={leafPath(w, h)} fill={pick(r, shades)} />
        <path d={`M${f(-w * 0.8)},0 L${f(w * 0.8)},0`} stroke="#fff" strokeOpacity=".3" strokeWidth="1" />
      </g>
    );
  }
  return (
    <g>
      <circle cx="150" cy="150" r="120" fill="#4f8338" />
      {leaves}
    </g>
  );
}

function Tortilla() {
  const r = rng("tortilla");
  const spots = [];
  for (let i = 0; i < 46; i++) {
    const [x, y] = inDisc(r, 150, 150, 112);
    spots.push(
      <ellipse key={i} cx={f(x)} cy={f(y)} rx={f(2 + r() * 6)} ry={f(1.5 + r() * 3)} fill="#b9803d"
        opacity={f(0.2 + r() * 0.35)} transform={`rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})`} />
    );
  }
  return (
    <g>
      <circle cx="150" cy="150" r="120" fill="#f0d49c" />
      <circle cx="150" cy="150" r="104" fill="none" stroke="#e2bd7c" strokeWidth="3" opacity=".6" />
      {spots}
      <path d="M48,112 Q150,82 252,112" fill="none" stroke="#d6ad68" strokeWidth="2.5" opacity=".7" />
      <path d="M48,196 Q150,226 252,196" fill="none" stroke="#d6ad68" strokeWidth="2.5" opacity=".7" />
    </g>
  );
}

/* ---------- Meze ---------- */

function Meze({ item, slot }) {
  const [cx, cy] = MEZE_SLOTS[slot] || MEZE_SLOTS[0];
  const r = rng(item.id);
  const d = blobPath(cx, cy, 31, r);
  const dots = [];
  for (let i = 0; i < 24; i++) {
    const [x, y] = inDisc(r, cx, cy, 22);
    dots.push(<circle key={i} cx={f(x)} cy={f(y)} r={f(1.1 + r() * 2.2)} fill={pick(r, item.art.dots)} />);
  }
  return (
    <g className="pop">
      <path d={d} fill="#2b1d0e" opacity=".16" transform="translate(0 3)" />
      <path d={d} fill={item.art.fill} />
      {dots}
      <ellipse cx={cx - 9} cy={cy - 11} rx="9" ry="4" fill="#fff" opacity=".22" />
    </g>
  );
}

/* ---------- Extra ---------- */

function Extra({ item, gradient }) {
  const [cx, cy] = EXTRA_POS[item.id] || [150, 150];
  const r = rng(item.id);

  if (item.id === "parmesan") {
    const shards = [];
    for (let i = 0; i < 7; i++) {
      const [x, y] = inDisc(r, cx, cy, 15);
      const a = r() * Math.PI;
      const L = 9 + r() * 6;
      const W = 4 + r() * 3;
      const p = [
        [x + Math.cos(a) * L, y + Math.sin(a) * L],
        [x + Math.cos(a + 1.9) * W, y + Math.sin(a + 1.9) * W],
        [x - Math.cos(a) * L * 0.8, y - Math.sin(a) * L * 0.8],
        [x + Math.cos(a - 1.4) * W, y + Math.sin(a - 1.4) * W],
      ];
      shards.push(<polygon key={i} points={p.map((q) => `${f(q[0])},${f(q[1])}`).join(" ")} />);
    }
    return <g className="pop" fill="#f4e6b0" stroke="#d2ba70" strokeWidth=".8" strokeLinejoin="round">{shards}</g>;
  }

  if (item.id === "avokado") {
    return (
      <g className="pop">
        {[-36, -12, 12, 36].map((rot, i) => (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot + 90})`}>
            <path d="M-21,0 Q-4,-10 21,-3 Q4,9 -21,0Z" fill="#2b1d0e" opacity=".22" transform="translate(1.5 2)" />
            <path d="M-21,0 Q-4,-10 21,-3 Q4,9 -21,0Z" fill="#e8efa6" stroke="#3d5a1f" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M-15,0 Q-2,-5 14,-2" fill="none" stroke="#a7c460" strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }

  // burrata
  const pepper = [];
  for (let i = 0; i < 10; i++) {
    const [x, y] = inDisc(r, cx, cy, 17);
    pepper.push(<circle key={i} cx={f(x)} cy={f(y)} r=".9" fill="#2a2a2a" />);
  }
  return (
    <g className="pop">
      <circle cx={cx} cy={cy + 3} r="22" fill="#2b1d0e" opacity=".15" />
      <circle cx={cx} cy={cy} r="22" fill={`url(#${gradient})`} stroke="#e7dcc4" />
      <path d={`M${cx - 2},${cy - 9} q8,-3 12,4 q-2,9 -11,8 q-6,-6 -1,-12Z`} fill="#fff4d8" stroke="#eadbb5" strokeWidth=".8" />
      <path d={`M${cx - 16},${cy + 6} q10,8 26,-2`} fill="none" stroke="#b5a92f" strokeWidth="2" strokeOpacity=".55" strokeLinecap="round" />
      {pepper}
    </g>
  );
}

/* ---------- Protein ---------- */

function Protein({ item }) {
  const [cx, cy] = PROTEIN;
  const r = rng(item.id);
  const kind = item.art.kind;
  const parts = [];

  if (kind === "shred" || kind === "doner") {
    const n = kind === "shred" ? 64 : 40;
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(r, cx, cy, 42, 30);
      const a = r() * Math.PI;
      const L = (kind === "shred" ? 6 : 8) + r() * 7;
      const bend = (r() - 0.5) * 8;
      const x2 = x + Math.cos(a) * L;
      const y2 = y + Math.sin(a) * L;
      parts.push(
        <path key={i} d={`M${f(x)},${f(y)} Q${f((x + x2) / 2 + bend)},${f((y + y2) / 2 - bend)} ${f(x2)},${f(y2)}`}
          stroke={pick(r, item.art.colors)} strokeWidth={f(kind === "shred" ? 3 + r() * 1.8 : 5 + r() * 2.5)}
          strokeLinecap="round" fill="none" />
      );
    }
    if (kind === "doner") {
      for (let i = 0; i < 6; i++) {
        const [x, y] = inDisc(r, cx, cy, 34, 22);
        parts.push(<path key={`s${i}`} d={blobPath(x, y, 4 + r() * 3, r, 6)} fill="#c0392b" opacity=".9" />);
      }
      for (let i = 0; i < 5; i++) {
        const [x, y] = inDisc(r, cx, cy, 36, 24);
        parts.push(
          <path key={`b${i}`} d={leafPath(6, 3.6)} fill="#3f8a3a" transform={`translate(${f(x)} ${f(y)}) rotate(${Math.round(r() * 180)})`} />
        );
      }
    }
  } else if (kind === "chunks") {
    for (let i = 0; i < 11; i++) {
      const [x, y] = inDisc(r, cx, cy, 36, 26);
      const w = 14 + r() * 6;
      const h = 12 + r() * 4;
      parts.push(
        <rect key={i} x={f(x - w / 2)} y={f(y - h / 2)} width={f(w)} height={f(h)} rx="5" fill={pick(r, item.art.colors)}
          stroke="#000" strokeOpacity=".14" transform={`rotate(${Math.round(r() * 90)} ${f(x)} ${f(y)})`} />
      );
    }
    for (let i = 0; i < 22; i++) {
      const [x, y] = inDisc(r, cx, cy, 38, 28);
      parts.push(<circle key={`k${i}`} cx={f(x)} cy={f(y)} r={f(0.8 + r() * 1)} fill={pick(r, item.art.specks)} />);
    }
  } else if (kind === "salmon") {
    [[-20, -2, -10], [16, 6, -4]].forEach(([dx, dy, rot], i) => {
      const x = cx + dx;
      const y = cy + dy;
      parts.push(
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <rect x="-20" y="-14" width="40" height="28" rx="7" fill="#e9774a" />
          <rect x="-20" y="10" width="40" height="5" rx="2.5" fill="#6b4a3a" />
          {[-12, -4, 4, 12].map((sx) => (
            <path key={sx} d={`M${sx},-12 q-4,10 1,22`} stroke="#fbc4a4" strokeWidth="1.8" fill="none" opacity=".85" />
          ))}
          <rect x="-20" y="-14" width="40" height="8" rx="4" fill="#c9562c" opacity=".35" />
        </g>
      );
    });
  } else if (kind === "falafel") {
    [[-26, -4], [2, 10], [28, -6]].forEach(([dx, dy], i) => {
      const x = cx + dx;
      const y = cy + dy;
      const crumbs = [];
      for (let k = 0; k < 10; k++) {
        const [px, py] = inDisc(r, x, y, 11);
        crumbs.push(<circle key={k} cx={f(px)} cy={f(py)} r={f(0.8 + r())} fill={pick(r, ["#6b4219", "#b0803f"])} />);
      }
      parts.push(
        <g key={i}>
          <circle cx={x} cy={y + 2} r="14" fill="#2b1d0e" opacity=".15" />
          <circle cx={x} cy={y} r="14" fill="#8a5a26" />
          {i === 2 ? <circle cx={x} cy={y} r="9.5" fill="#86a956" stroke="#b58a4c" strokeWidth="1.5" /> : crumbs}
        </g>
      );
    });
  } else if (kind === "cheese") {
    [[-24, -2], [6, 10], [28, -8]].forEach(([dx, dy], i) => {
      const x = cx + dx;
      const y = cy + dy;
      parts.push(
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="16" fill="#2b1d0e" opacity=".12" cy="2" />
          <circle r="16" fill="#f8f1df" stroke="#e1d1ac" />
          <g transform="rotate(-35)" stroke="#a8733a" strokeWidth="2.6" strokeLinecap="round" opacity=".75">
            <path d="M-10,-6 L10,-6" />
            <path d="M-12,0 L12,0" />
            <path d="M-10,6 L10,6" />
          </g>
        </g>
      );
    });
  } else if (kind === "meatball") {
    [[-26, -6], [-4, -12], [18, -4], [-16, 12], [8, 12], [30, 12]].forEach(([dx, dy], i) => {
      const x = cx + dx;
      const y = cy + dy;
      const bits = [];
      for (let k = 0; k < 6; k++) {
        const [px, py] = inDisc(r, x, y, 8);
        bits.push(<circle key={k} cx={f(px)} cy={f(py)} r={f(0.8 + r() * 0.9)} fill="#a65c2f" />);
      }
      parts.push(
        <g key={i}>
          <circle cx={x} cy={y + 2} r="11" fill="#2b1d0e" opacity=".15" />
          <circle cx={x} cy={y} r="11" fill="#74361d" />
          {bits}
          <circle cx={x - 3} cy={y - 4} r="3" fill="#fff" opacity=".15" />
        </g>
      );
    });
  }

  return <g className="pop">{parts}</g>;
}

/* ---------- Garnitür ---------- */

function Garnish({ item }) {
  const r = rng(item.id + "-g");
  const pos = () => inDisc(r, 150, 150, 104);
  const out = [];

  if (item.kind === "onion") {
    for (let i = 0; i < 8; i++) {
      const [x, y] = pos();
      const rad = 6 + r() * 4;
      const a = r() * Math.PI * 2;
      const sweep = 2.2 + r() * 1.6;
      const x1 = x + Math.cos(a) * rad, y1 = y + Math.sin(a) * rad;
      const x2 = x + Math.cos(a + sweep) * rad, y2 = y + Math.sin(a + sweep) * rad;
      out.push(<path key={i} d={`M${f(x1)},${f(y1)} A${f(rad)},${f(rad)} 0 0 1 ${f(x2)},${f(y2)}`} />);
    }
    return <g className="pop" fill="none" stroke="#dc6a9e" strokeWidth="3" strokeLinecap="round">{out}</g>;
  }
  if (item.kind === "pomegranate") {
    for (let i = 0; i < 18; i++) {
      const [x, y] = pos();
      out.push(
        <g key={i}>
          <circle cx={f(x)} cy={f(y)} r="3" fill="#c51f3c" />
          <circle cx={f(x - 1)} cy={f(y - 1)} r=".9" fill="#fff" opacity=".6" />
        </g>
      );
    }
    return <g className="pop">{out}</g>;
  }
  if (item.kind === "mint" || item.kind === "rocket") {
    const n = item.kind === "mint" ? 9 : 7;
    const [w, h] = item.kind === "mint" ? [7, 4.6] : [11, 4.4];
    const fill = item.kind === "mint" ? "#4e9a52" : "#557f31";
    for (let i = 0; i < n; i++) {
      const [x, y] = pos();
      out.push(
        <g key={i} transform={`translate(${f(x)} ${f(y)}) rotate(${Math.round(r() * 180)})`}>
          <path d={leafPath(w, h)} fill={fill} stroke="#2f5e2a" strokeWidth=".6" />
          <path d={`M${-w * 0.8},0 L${w * 0.8},0`} stroke="#c8e6b5" strokeWidth=".8" />
        </g>
      );
    }
    return <g className="pop">{out}</g>;
  }
  if (item.kind === "cabbage") {
    for (let i = 0; i < 12; i++) {
      const [x, y] = pos();
      const a = r() * Math.PI;
      const L = 10 + r() * 8;
      out.push(
        <path key={i} d={`M${f(x)},${f(y)} q${f(Math.cos(a) * L * 0.5 + 4)},${f(Math.sin(a) * L * 0.5 - 4)} ${f(Math.cos(a) * L)},${f(Math.sin(a) * L)}`} />
      );
    }
    return <g className="pop" fill="none" stroke="#7d3c8f" strokeWidth="2.2" strokeLinecap="round">{out}</g>;
  }
  // sesame
  for (let i = 0; i < 40; i++) {
    const [x, y] = pos();
    out.push(<ellipse key={i} cx={f(x)} cy={f(y)} rx="1.9" ry="1.1" transform={`rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})`} />);
  }
  return <g className="pop" fill="#f5e8c6" stroke="#c8b27f" strokeWidth=".4">{out}</g>;
}

/* ---------- Sos ---------- */

function Sauce({ item, index }) {
  const r = rng(item.id + "-s");
  const pts = [];
  const rows = 7;
  for (let i = 0; i < rows; i++) {
    const y = -78 + (156 / (rows - 1)) * i;
    const half = Math.sqrt(Math.max(0, 100 * 100 - y * y)) * (0.72 + r() * 0.12);
    pts.push([i % 2 ? half : -half, y + (r() - 0.5) * 8]);
  }
  const rot = -18 + index * 52;
  const d = smoothOpen(pts.map(([x, y]) => [150 + x, 150 + y]));
  return (
    <g className="fade" transform={`rotate(${rot} 150 150)`}>
      <path d={d} fill="none" stroke="#2b1d0e" strokeOpacity=".12" strokeWidth="5" strokeLinecap="round" transform="translate(0 1.5)" />
      <path d={d} fill="none" stroke={item.color} strokeWidth="4.2" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1.1" strokeLinecap="round" transform="translate(-.8 -.8)" />
    </g>
  );
}

/* ---------- Baharat ---------- */

function Spice({ item }) {
  const r = rng(item.id + "-sp");
  const dots = [];
  for (let i = 0; i < 56; i++) {
    const [x, y] = inDisc(r, 150, 150, 108);
    dots.push(<circle key={i} cx={f(x)} cy={f(y)} r={f(0.7 + r() * 1.1)} opacity={f(0.7 + r() * 0.3)} />);
  }
  return <g className="fade" fill={item.color}>{dots}</g>;
}
