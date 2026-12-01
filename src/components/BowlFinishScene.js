import LoadingImage from "./loading/LoadingImage";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import OrderReceipt from "./OrderReceipt";

import "../assets/css/bowl-package-turn.css";

const SIDE_IMAGE = "/assets/bowl/web/bowl_side.webp";

export default function BowlFinishScene({ selected = [], children }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="bloom-finish-scene">
      <div className="bloom-finish-scene-inner">
        {/* PACKAGED BOWL */}
        <div className="bloom-finish-product">
          <div
            className="bloom-turn-stage"
            role="img"
            aria-label="Bowl Bloom paketli salata kasesi"
          >
            {/* BOWL ENTRANCE ANIMATION */}
            <motion.div
              className="bloom-turn-object"
              initial={
                reduceMotion
                  ? false
                  : {
                      scale: 0.35,
                      opacity: 1,
                    }
              }
              animate={{
                scale: 1,
                opacity: 1,
              }}
              transition={{
                scale: {
                  duration: 1.2,
                  ease: "linear",
                },
                opacity: {
                  duration: 0,
                },
              }}
            >
              <LoadingImage
                className="bloom-turn-side-image"
                src={SIDE_IMAGE}
                alt=""
                draggable={false}
              />
            </motion.div>

            {/* SOFT GROUND SHADOW */}
            <motion.div
              className="bloom-turn-shadow"
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      scale: 0.35,
                    }
              }
              animate={{
                opacity: 0.24,
                scale: 1,
              }}
              transition={{
                duration: reduceMotion ? 0 : 1.2,
                ease: "linear",
              }}
            />
          </div>

          {/* FINAL MESSAGE */}
          <motion.div
            className="bloom-finish-message bloom-turn-message"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 10,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: reduceMotion ? 0 : 1.1,
              duration: reduceMotion ? 0 : 0.4,
              ease: "easeOut",
            }}
          >
            <span>SEVGİYLE HAZIRLANDI</span>

            <h2>Kasen hazır!</h2>

            <p>
              Taze hazırlandı. Tamamen sana özel.
            </p>
          </motion.div>

          {children}
        </div>

        {/* RECEIPT */}
        <OrderReceipt selected={selected} />
      </div>
    </div>
  );
}
