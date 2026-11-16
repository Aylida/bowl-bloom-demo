// Hilal Polat / bowl-bloom: src/components/animations/BowlCluster.jsx (filter desteği eklendi).
import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const MAX_STAGGER_SECONDS = 0.9;

// Bir protein yığınını ya da malzeme öbeğini çizer.
export default function BowlCluster({ layout, zIndex, initiallySettled = false, filter }) {
  const reduceMotion = useReducedMotion();

  if (!layout) return null;

  const { pieces } = layout;
  const stagger = Math.min(0.09, MAX_STAGGER_SECONDS / pieces.length);

  return (
    <div
      className="bloom-cluster-layer"
      style={{ zIndex }}
      aria-hidden="true"
    >
      {pieces.map((piece, index) => (
        <span
          key={index}
          className="bloom-cluster-slot"
          style={{
            filter,
            left: `${piece.x}%`,
            top: `${piece.y}%`,
            width: `${piece.width}%`,
          }}
        >
          <motion.img
            className={`bloom-cluster-piece is-depth-${piece.depth}`}
            src={piece.image}
            alt=""
            draggable={false}
            initial={
              reduceMotion || initiallySettled
                ? false
                : {
                    opacity: 0,
                    y: -70,
                    rotate: piece.rotate - 30,
                    scale: piece.scale * 1.3,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              rotate: piece.rotate,
              scale: piece.scale,
            }}
            exit={{
              opacity: 0,
              scale: piece.scale * 0.8,
              transition: { duration: 0.2 },
            }}
            transition={{
              delay: index * stagger,
              type: "spring",
              stiffness: 170,
              damping: 20,
              opacity: {
                delay: index * stagger,
                duration: 0.14,
              },
            }}
          />
        </span>
      ))}
    </div>
  );
}
