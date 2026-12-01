
import React, { useMemo } from "react";
import "../../assets/css/sauce-pour-animation.css";

// thickness: sosun yoğunluğu; tahini kalın, limonlu sos ince akar.
const SAUCES = {
  tahini: {
    main: "#D6AE68",
    light: "#F4D9A2",
    shadow: "#6E4C22",
    thickness: 0.6,
    seed: 3.1,
  },
  teriyaki: {
    main: "#71391F",
    light: "#AD7046",
    shadow: "#2E140B",
    thickness: 0.52,
    seed: 7.7,
  },
  "spicy-mayo": {
    main: "#F28B51",
    light: "#FFC18E",
    shadow: "#8A3B20",
    thickness: 0.58,
    seed: 12.4,
  },
  "lemon-herb": {
    main: "#B9C96D",
    light: "#E2E8A0",
    shadow: "#566626",
    thickness: 0.46,
    seed: 19.2,
  },
};

const POINT_COUNT = 320;
const TURNS = 3.5;
const INNER_RADIUS = 2.5;
const OUTER_RADIUS = 34;
const DROPLET_COUNT = 8;

const round = (value) => Math.round(value * 100) / 100;

const toPath = (points) =>
  points
    .map(
      ([x, y], index) =>
        `${index === 0 ? "M" : "L"} ${round(x)} ${round(y)}`
    )
    .join(" ");

// Şişeyle ortadan kenara doğru sıkılmış bir spiral oluşturur.
// İkinci sos, ilkinin halkalarının arasından geçer.
const buildSpiral = ({ seed, thickness }, layerIndex) => {
  const wobble = (s, frequency, offset) =>
    Math.sin(s * frequency + seed * offset) * 0.6 +
    Math.sin(s * frequency * 2.3 + seed * offset * 1.7) * 0.4;

  const spacing = (OUTER_RADIUS - INNER_RADIUS) / TURNS;
  const radialShift = layerIndex % 2 === 1 ? spacing / 2 : 0;
  const startAngle = seed + (layerIndex % 2 === 1 ? Math.PI : 0);

  const center = Array.from({ length: POINT_COUNT }, (_, index) => {
    const s = index / (POINT_COUNT - 1);

    // Karekök, el hızının spiral boyunca sabit kalmasını sağlar.
    const progress = Math.sqrt(s);
    const angle = startAngle + progress * TURNS * Math.PI * 2;
    const radius = Math.min(
      OUTER_RADIUS,
      INNER_RADIUS +
        radialShift * progress +
        progress * (OUTER_RADIUS - INNER_RADIUS) +
        wobble(s, 27, 2) * 1.5
    );

    return [
      50 + Math.cos(angle) * radius,
      50 + Math.sin(angle) * radius,
    ];
  });

  const lengths = center.map((point, index) => {
    const next = center[Math.min(index + 1, POINT_COUNT - 1)];
    const previous = center[Math.max(index - 1, 0)];

    return Math.hypot(next[0] - previous[0], next[1] - previous[1]);
  });

  const normalAt = (index) => {
    const next = center[Math.min(index + 1, POINT_COUNT - 1)];
    const previous = center[Math.max(index - 1, 0)];
    const length = lengths[index] || 1;

    return [
      -(next[1] - previous[1]) / length,
      (next[0] - previous[0]) / length,
    ];
  };

  const left = [];
  const right = [];

  center.forEach(([x, y], index) => {
    const s = index / (POINT_COUNT - 1);
    const taper = Math.min(1, 0.45 + s / 0.02, 0.3 + (1 - s) / 0.02);
    const halfWidth =
      thickness * taper * (1 + wobble(s, 37, 5) * 0.32);
    const [normalX, normalY] = normalAt(index);

    left.push([x + normalX * halfWidth, y + normalY * halfWidth]);
    right.push([x - normalX * halfWidth, y - normalY * halfWidth]);
  });

  const droplets = Array.from(
    { length: DROPLET_COUNT },
    (_, index) => {
      const s = (index + 0.5) / DROPLET_COUNT;
      const pointIndex = Math.min(
        POINT_COUNT - 1,
        Math.round(s * (POINT_COUNT - 1))
      );
      const [normalX, normalY] = normalAt(pointIndex);
      const distance =
        (index % 2 === 0 ? 1 : -1) *
        (1.8 + (wobble(s, 41, 7) + 1) * 0.6);

      return {
        x: round(center[pointIndex][0] + normalX * distance),
        y: round(center[pointIndex][1] + normalY * distance),
        radius: round(
          thickness * (0.36 + (wobble(s, 43, 8) + 1) * 0.2)
        ),
        delay: round(s * 1.9),
      };
    }
  );

  return {
    line: toPath(center),
    ribbon: `${toPath([...left, ...right.reverse()])} Z`,
    droplets,
  };
};

export default function SaucePourAnimation({
  sauceId,
  layerIndex = 0,
  zIndex,
}) {
  const colors = SAUCES[sauceId];

  const spiral = useMemo(
    () => (colors ? buildSpiral(colors, layerIndex) : null),
    [colors, layerIndex]
  );

  if (!colors) return null;

  const maskId = `bloom-sauce-reveal-${sauceId}-${layerIndex}`;

  return (
    <div className="bloom-sauce-layer" style={{ zIndex }}>
      <svg
        className="bloom-sauce-svg"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100"
          height="100"
        >
          <path
            className="bloom-sauce-reveal"
            d={spiral.line}
            pathLength="1"
            fill="none"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>

        <g mask={`url(#${maskId})`}>
          {/* Sosun malzemelere düşen gölgesi */}
          <path
            d={spiral.ribbon}
            fill={colors.shadow}
            opacity="0.38"
            transform="translate(0.35 0.6)"
          />

          {/* Sosun ana gövdesi */}
          <path d={spiral.ribbon} fill={colors.main} />

          {/* Üst parlaklık */}
          <path
            d={spiral.line}
            fill="none"
            stroke={colors.light}
            strokeWidth={0.3 * colors.thickness}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.65"
            transform="translate(-0.14 -0.22)"
          />
        </g>

        {/* Çizginin yanına sıçrayan küçük damlalar */}
        {spiral.droplets.map((drop, index) => (
          <g
            key={index}
            className="bloom-sauce-drop"
            style={{ animationDelay: `${drop.delay}s` }}
          >
            <circle
              cx={drop.x + 0.15}
              cy={drop.y + 0.25}
              r={drop.radius}
              fill={colors.shadow}
              opacity="0.35"
            />
            <circle
              cx={drop.x}
              cy={drop.y}
              r={drop.radius}
              fill={colors.main}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
