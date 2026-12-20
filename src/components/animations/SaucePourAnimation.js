import React, { useMemo } from "react";
import "../../assets/css/sauce-pour-animation.css";

// Kasede görünen sos sarmalı fotoğrafları (public/assets/sauce/plate/bowl).
const SAUCES = ["tahini", "teriyaki", "spicy-mayo", "lemon-herb"];

// Fotoğrafın kaplayacağı alan (viewBox 0-100 içinde).
const PHOTO_SIZE = 74;

// Açılış maskesi: ortadan kenara giden, aralıksız kaplayan kalın bir spiral.
const REVEAL_TURNS = 6;
const REVEAL_RADIUS = 40;
const REVEAL_WIDTH = (REVEAL_RADIUS / REVEAL_TURNS) * 1.35;
const POINT_COUNT = 360;

const round = (value) => Math.round(value * 100) / 100;

const buildReveal = (startAngle) =>
  Array.from({ length: POINT_COUNT }, (_, index) => {
    const s = index / (POINT_COUNT - 1);
    const angle = startAngle + s * REVEAL_TURNS * Math.PI * 2;
    const radius = s * REVEAL_RADIUS;

    return `${index === 0 ? "M" : "L"} ${round(50 + Math.cos(angle) * radius)} ${round(
      50 + Math.sin(angle) * radius
    )}`;
  }).join(" ");

export default function SaucePourAnimation({
  sauceId,
  layerIndex = 0,
  zIndex,
}) {
  // İkinci sos ters yönde durur, ilkinin halkalarının arasına oturur.
  const rotation = layerIndex % 2 === 1 ? 180 : 0;
  const scale = layerIndex % 2 === 1 ? 0.9 : 1;

  const reveal = useMemo(
    () => buildReveal((rotation * Math.PI) / 180),
    [rotation]
  );

  if (!SAUCES.includes(sauceId)) return null;

  const maskId = `bloom-sauce-reveal-${sauceId}-${layerIndex}`;
  const size = PHOTO_SIZE * scale;
  const offset = 50 - size / 2;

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
            d={reveal}
            pathLength="1"
            fill="none"
            stroke="#fff"
            strokeWidth={REVEAL_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>

        <g mask={`url(#${maskId})`}>
          <image
            className="bloom-sauce-photo"
            href={`/assets/sauce/plate/bowl/${sauceId}.webp`}
            x={offset}
            y={offset}
            width={size}
            height={size}
            preserveAspectRatio="xMidYMid meet"
            transform={`rotate(${rotation} 50 50)`}
          />
        </g>
      </svg>
    </div>
  );
}
