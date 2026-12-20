
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiEdit2,
  FiPackage,
  FiRotateCcw,
} from "react-icons/fi";

import {
  categories,
  ingredients,
} from "../data/ingredients";

import BowlCluster from "./animations/BowlCluster";
import {
  buildDollopLayout,
  buildProteinLayout,
  buildToppingLayout,
} from "../data/bowlLayout";
import SaucePourAnimation from "./animations/SaucePourAnimation";

import LoadingImage from "./loading/LoadingImage";
import BowlFinishScene from "./BowlFinishScene";
import OrderReceipt, { getBowlTotal } from "./OrderReceipt";
import "../assets/css/bowl-finish-scene.css";

import "../assets/css/builder.css";
import "../assets/css/builder-kitchen.css";
import "../assets/css/bowl-layers.css";
import "../assets/css/steel-counter.css";

/* ==========================================
   CONFIGURATION
========================================== */

const steps = [
  "base",
  "protein",
  "toppings",
  "meze",
  "sauce",
]
  .map((id) => categories.find((item) => item.id === id))
  .filter(Boolean);

const BOWL_IMAGE = "/assets/bowl/web/bowl.webp";
const COUNTER_IMAGE = "/assets/bowl/counter/counter.jpg";
const DRAG_THRESHOLD = 7;

// Son sos seçilince, spiral bitene kadar bekleyip kaseyi büyütür.
const SAUCE_LIMIT =
  steps.find((item) => item.id === "sauce")?.max ?? 2;
const REVIEW_DELAY_MS = 2300;

// Kasede ilk eklenen en altta, son eklenen en üstte durur.
// Katman sırası önceliklidir: geri dönüp taban değişse bile taban altta kalır.
// Protein, kenarları altına girsin diye malzemelerin üstündedir.
const STEP_ORDER = ["base", "toppings", "protein", "meze", "sauce"];
const layerOf = (selected, item) =>
  10 +
  STEP_ORDER.indexOf(item.category) * 10 +
  selected
    .filter((other) => other.category === item.category)
    .findIndex((other) => other.id === item.id);

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("tr-TR", {
    maximumFractionDigits: 2,
  });

/* ==========================================
   MAIN COMPONENT
========================================== */

const BowlBuilder = ({ preset = null, onTotalChange, presetRequest, onPresetApplied, builderRef }) => {
  // URL presets initialize once; in-page requests replace state without remounting.
  const [step, setStep] = useState(() => preset ? steps.findIndex((item) => item.id === "sauce") : 0);
  const [selected, setSelected] = useState(() => preset?.ingredients || []);
  const [settledIds, setSettledIds] = useState(() => new Set(preset?.ingredients.map((item) => item.id) || []));
  const [showFinishScene, setShowFinishScene] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [presetRevision, setPresetRevision] = useState(0);
  const lastPresetRequestRef = useRef(null);

  useEffect(() => {
    if (onTotalChange) onTotalChange(getBowlTotal(selected));
  }, [selected, onTotalChange]);

  const reviewTimerRef = useRef(null);
  const previousSauceCountRef = useRef(0);
  const bowlRef = useRef(null);
  const pointerRef = useRef(null);
  const previewRef = useRef(null);
  const previewImageRef = useRef(null);
  const dragFrameRef = useRef(null);
  const latestPositionRef = useRef(null);
  const toppingSlotsRef = useRef({});
  const overBowlRef = useRef(false);

  // Automatic navigation timer

  /* ==========================================
     CATEGORY DATA
  ========================================== */

  const category = steps[step];

  const visibleIngredients = ingredients.filter(
    (item) => item.category === category.id
  );

  const base = selected.find(
    (item) => item.category === "base"
  );

  const protein = selected.find(
    (item) => item.category === "protein"
  );

  const selectedSauces = selected.filter(
    (item) => item.category === "sauce"
  );

  const selectedMezes = selected.filter(
    (item) => item.category === "meze"
  );

  const selectedInCategory = selected.filter(
    (item) => item.category === category.id
  ).length;

  const isLastStep = step === steps.length - 1;

  const sauceCount = selectedSauces.length;

  const closeReview = useCallback(() => {
    clearTimeout(reviewTimerRef.current);
    setIsReviewing(false);
  }, []);

  // Kase yalnızca son sos eklendiği anda büyür; geri dönünce kendiliğinden açılmaz.
  useEffect(() => {
    const previousCount = previousSauceCountRef.current;

    previousSauceCountRef.current = sauceCount;

    if (sauceCount < SAUCE_LIMIT) {
      clearTimeout(reviewTimerRef.current);
      setIsReviewing(false);
    } else if (previousCount < SAUCE_LIMIT) {
      reviewTimerRef.current = setTimeout(
        () => setIsReviewing(true),
        REVIEW_DELAY_MS
      );
    }
  }, [sauceCount]);

  useEffect(
    () => () => clearTimeout(reviewTimerRef.current),
    []
  );

  /* ==========================================
     TOPPING SELECTIONS
  ========================================== */

  const toppings = selected.filter(
    (item) => item.category === "toppings"
  );

  // Her malzeme seçili kaldığı sürece kasedeki yerini korur, böylece
  // bir malzeme çıkarıldığında diğerleri yerinden oynamaz.
  const toppingSlots = toppingSlotsRef.current;

  Object.keys(toppingSlots).forEach((id) => {
    if (!toppings.some((item) => item.id === id)) {
      delete toppingSlots[id];
    }
  });

  toppings.forEach((item) => {
    if (toppingSlots[item.id] !== undefined) return;

    const taken = Object.values(toppingSlots);
    let slot = 0;

    while (taken.includes(slot)) slot++;

    toppingSlots[item.id] = slot;
  });

  /* ==========================================
     PRELOAD IMAGES
  ========================================== */

  useEffect(() => {
    const sources = new Set([
      BOWL_IMAGE,
      ...ingredients.map((item) => item.image),
      ...ingredients.map((item) => item.plate),
    ]);

    const loadedImages = [];

    sources.forEach((src) => {
      if (!src) return;

      const image = new Image();
      image.decoding = "async";
      image.src = src;

      loadedImages.push(image);
    });

    return () => {
      loadedImages.length = 0;
    };
  }, []);

  /* ==========================================
     PREVENT NATIVE IMAGE DRAGGING
  ========================================== */

  useEffect(() => {
    const preventNativeDrag = (event) => {
      if (
        event.target.closest?.(".bloom-ingredient")
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener(
      "dragstart",
      preventNativeDrag
    );

    return () => {
      window.removeEventListener(
        "dragstart",
        preventNativeDrag
      );
    };
  }, []);

  /* ==========================================
     CLEANUP
  ========================================== */

  useEffect(() => {
    return () => {
      if (dragFrameRef.current !== null) {
        cancelAnimationFrame(dragFrameRef.current);
      }
    };
  }, []);

  /* ==========================================
     SELECT INGREDIENT
  ========================================== */

  const toggleIngredient = (ingredient) => {
    // Once edited, imported ingredients use the usual entry animation on re-add.
    setSettledIds((current) => {
      const next = new Set(current);
      if (["base", "protein"].includes(ingredient.category)) {
        ingredients.filter((item) => item.category === ingredient.category).forEach((item) => next.delete(item.id));
      } else {
        next.delete(ingredient.id);
      }
      return next;
    });
    setSelected((current) => {
      const alreadySelected = current.some(
        (item) => item.id === ingredient.id
      );

      // Remove an already selected ingredient.
      if (alreadySelected) {
        return current.filter(
          (item) => item.id !== ingredient.id
        );
      }

      // Only one base or protein.
      if (
        ["base", "protein"].includes(
          ingredient.category
        )
      ) {
        return [
          ...current.filter(
            (item) =>
              item.category !== ingredient.category
          ),
          ingredient,
        ];
      }

      // Respect the category selection limit.
      const currentCategory = categories.find(
        (item) => item.id === ingredient.category
      );

      const maxSelections = currentCategory?.max;

      const categoryCount = current.filter(
        (item) =>
          item.category === ingredient.category
      ).length;

      if (
        typeof maxSelections === "number" &&
        categoryCount >= maxSelections
      ) {
        return current;
      }

      return [...current, ingredient];
    });
  };

  /* ==========================================
     BOWL DROP DETECTION
  ========================================== */

  const isPointInsideBowl = (x, y) => {
    const bowl = bowlRef.current;

    if (!bowl) return false;

    const rect = bowl.getBoundingClientRect();

    const dx =
      x - (rect.left + rect.width / 2);

    const dy =
      y - (rect.top + rect.height / 2);

    const radius =
      Math.min(rect.width, rect.height) * 0.4;

    return (
      dx * dx + dy * dy <= radius * radius
    );
  };

  /* ==========================================
     DRAG PREVIEW
  ========================================== */

  const updateDragVisual = () => {
    dragFrameRef.current = null;

    const position = latestPositionRef.current;
    const preview = previewRef.current;

    if (!position || !preview) return;

    preview.style.transform =
      `translate3d(${position.x}px, ${position.y}px, 0) ` +
      "translate(-50%, -50%)";

    const inside = isPointInsideBowl(
      position.x,
      position.y
    );

    if (inside !== overBowlRef.current) {
      overBowlRef.current = inside;

      bowlRef.current?.classList.toggle(
        "bloom-bowl-ready",
        inside
      );
    }
  };

  const scheduleDragVisual = (x, y) => {
    latestPositionRef.current = { x, y };

    if (dragFrameRef.current === null) {
      dragFrameRef.current =
        requestAnimationFrame(updateDragVisual);
    }
  };

  const clearDrag = useCallback(() => {
    if (dragFrameRef.current !== null) {
      cancelAnimationFrame(dragFrameRef.current);
    }

    dragFrameRef.current = null;
    pointerRef.current = null;
    latestPositionRef.current = null;
    overBowlRef.current = false;

    if (previewRef.current) {
      previewRef.current.style.display = "none";
    }

    bowlRef.current?.classList.remove(
      "bloom-bowl-ready"
    );
  }, []);

  /* ==========================================
     POINTER EVENTS
  ========================================== */

  const handlePointerDown = (
    event,
    ingredient
  ) => {
    if (
      event.pointerType === "mouse" &&
      event.button !== 0
    ) {
      return;
    }

    const exists = selected.some(
      (item) => item.id === ingredient.id
    );

    const categoryCount = selected.filter(
      (item) =>
        item.category === ingredient.category
    ).length;

    const categoryConfig = categories.find(
      (item) => item.id === ingredient.category
    );

    const isMultiSelect = ![
      "base",
      "protein",
    ].includes(ingredient.category);

    const limitReached =
      isMultiSelect &&
      typeof categoryConfig?.max === "number" &&
      categoryCount >= categoryConfig.max;

    if (!exists && limitReached) {
      return;
    }

    pointerRef.current = {
      pointerId: event.pointerId,
      ingredient,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };

    event.currentTarget.setPointerCapture(
      event.pointerId
    );
  };

  const handlePointerMove = (event) => {
    const pointer = pointerRef.current;

    if (
      !pointer ||
      pointer.pointerId !== event.pointerId
    ) {
      return;
    }

    const distance = Math.hypot(
      event.clientX - pointer.startX,
      event.clientY - pointer.startY
    );

    if (
      !pointer.moved &&
      distance < DRAG_THRESHOLD
    ) {
      return;
    }

    if (!pointer.moved) {
      pointer.moved = true;

      if (
        previewRef.current &&
        previewImageRef.current
      ) {
        previewImageRef.current.src =
          pointer.ingredient.image;

        previewRef.current.style.display = "flex";
      }
    }

    scheduleDragVisual(
      event.clientX,
      event.clientY
    );
  };

  const handlePointerUp = (event) => {
    const pointer = pointerRef.current;

    if (
      !pointer ||
      pointer.pointerId !== event.pointerId
    ) {
      return;
    }

    if (!pointer.moved) {
      // Click or tap selection
      toggleIngredient(pointer.ingredient);
    } else {
      const droppedInBowl = isPointInsideBowl(
        event.clientX,
        event.clientY
      );

      const exists = selected.some(
        (item) =>
          item.id === pointer.ingredient.id
      );

      if (droppedInBowl && !exists) {
        // Drag-and-drop selection
        toggleIngredient(pointer.ingredient);
      }
    }

    clearDrag();
  };

  const handleKeyboardClick = (
    event,
    ingredient
  ) => {
    if (event.detail === 0) {
      toggleIngredient(ingredient);
    }
  };

  /* ==========================================
     MANUAL NAVIGATION
  ========================================== */

  const goNext = () => {
    clearDrag();
    closeReview();

    setShowFinishScene(false);

    setStep((current) =>
      Math.min(current + 1, steps.length - 1)
    );
  };

  const goBack = () => {
    clearDrag();
    closeReview();

    // From the packaged bowl, Back returns to the bowl on the same step.
    if (showFinishScene) {
      setShowFinishScene(false);
      return;
    }

    setStep((current) =>
      Math.max(current - 1, 0)
    );
  };

  const finishBowl = () => {
    clearDrag();
    closeReview();
    setShowFinishScene(true);
  };

  // Paketlenen kaseden Geri ile son adıma, ek malzemelere dönülür.
  const packBowl = () => {
    setStep(steps.length - 1);
    finishBowl();
  };

  const reset = () => {
    clearDrag();
    closeReview();

    setShowFinishScene(false);
    setSelected([]);
    setSettledIds(new Set());
    setStep(0);
  };

  // Apply all preset state before painting. Only the visual workspace is reset
  // to discard outgoing ingredient/packaging animations; this Builder stays mounted.
  useLayoutEffect(() => {
    if (!presetRequest || lastPresetRequestRef.current === presetRequest) return;
    lastPresetRequestRef.current = presetRequest;
    clearDrag();
    closeReview();
    previousSauceCountRef.current = 0;
    toppingSlotsRef.current = {};
    setSelected(presetRequest.preset.ingredients);
    setSettledIds(new Set(presetRequest.preset.ingredients.map((item) => item.id)));
    setStep(steps.findIndex((item) => item.id === "sauce"));
    setShowFinishScene(false);
    setPresetRevision(presetRequest.revision);
  }, [presetRequest, clearDrag, closeReview]);

  useLayoutEffect(() => {
    if (presetRevision > 0) onPresetApplied?.();
  }, [presetRevision, onPresetApplied]);

  /* ==========================================
     JSX
  ========================================== */

  const finishActions = (
    <div className="bloom-step-actions">
      <button
        type="button"
        className="bloom-step-btn"
        onClick={goBack}
        disabled={step === 0}
      >
        <FiArrowLeft />
        Geri
      </button>

      <button
        type="button"
        className="bloom-step-btn"
        onClick={reset}
      >
        <FiRotateCcw />
        Sıfırla
      </button>
    </div>
  );

  return (
    <section
      ref={builderRef}
      className="bloom-builder bloom-kitchen bloom-open-counter"
      id="builder"
    >
      <div
        className="bloom-countertop"
        style={{ backgroundImage: `url(${COUNTER_IMAGE})` }}
        aria-hidden="true"
      />

      <div className="container bloom-container">
        {/* WORKSPACE / PACKAGED BOWL */}
        <div className="bloom-workspace">
          <AnimatePresence key={presetRevision} mode="wait">
            {showFinishScene ? (
              <BowlFinishScene key="finished-bowl" selected={selected}>
                {finishActions}
              </BowlFinishScene>
            ) : (
              <motion.div
                key="bowl-builder-workspace"
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3 }}
              >
                <div
                  className={`bloom-main-layout ${
                    isReviewing ? "is-reviewing" : ""
                  }`}
                >
            {/* CENTER: BOWL */}
            <div className="bloom-stage">
              <div
                ref={bowlRef}
                className={`bloom-bowl ${
                  base?.plate
                    ? "has-plate-photo"
                    : ""
                }`}
              >
                <LoadingImage
                  className="bloom-bowl-image"
                  src={BOWL_IMAGE}
                  alt="Seramik salata kasesi"
                  draggable={false}
                />

                {/* BASE: yalnızca plate fotoğrafı, animasyonsuz */}
                {base?.plate && (
                  <LoadingImage
                    key={base.id}
                    className={`bloom-base-photo bloom-base-plate is-${base.id}`}
                    src={base.plate}
                    alt=""
                    draggable={false}
                    style={{ zIndex: layerOf(selected, base) }}
                  />
                )}

                {/* TOPPINGS */}
                <AnimatePresence>
                  {toppings
                    .filter((item) => item.plate)
                    .map((item) => (
                      <BowlCluster
                        key={item.id}
                        layout={buildToppingLayout(
                          item.plate,
                          toppingSlots[item.id],
                          item.id
                        )}
                        zIndex={layerOf(selected, item)}
                        initiallySettled={settledIds.has(item.id)}
                      />
                    ))}
                </AnimatePresence>

                {/* PROTEIN */}
                <AnimatePresence mode="wait">
                  {protein?.plate && (
                    <BowlCluster
                      key={protein.id}
                      layout={buildProteinLayout(protein.plate, protein.id)}
                      zIndex={layerOf(selected, protein)}
                      initiallySettled={settledIds.has(protein.id)}
                    />
                  )}
                </AnimatePresence>

                {/* MEZE */}
                <AnimatePresence mode="sync">
                  {selectedMezes
                    .filter((item) => item.plate)
                    .map((item, index) => (
                      <BowlCluster
                        key={`meze-${item.id}`}
                        layout={buildDollopLayout(item.plate, index)}
                        zIndex={layerOf(selected, item)}
                        initiallySettled={settledIds.has(item.id)}
                      />
                    ))}
                </AnimatePresence>

                {/* SAUCE: eskisi gibi dökülür */}
                <AnimatePresence mode="sync">
                  {selectedSauces.map((item, index) => (
                    <SaucePourAnimation
                      key={`sauce-${item.id}`}
                      sauceId={item.id}
                      layerIndex={index}
                      zIndex={layerOf(selected, item)}
                    />
                  ))}
                </AnimatePresence>

                {/* BOWL WALL SHADOW */}
                <AnimatePresence>
                  {base && (
                    <motion.div
                      key="rim-shade"
                      className="bloom-rim-shade"
                      initial={settledIds.has(base.id) ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.8 }}
                    />
                  )}
                </AnimatePresence>

                {/* Görsellerin kenarındaki yarı saydam haleyi temizler */}
                <svg
                  className="bloom-piece-filters"
                  aria-hidden="true"
                >
                  <filter
                    id="bloom-piece-edge"
                    colorInterpolationFilters="sRGB"
                  >
                    <feComponentTransfer>
                      <feFuncA
                        type="linear"
                        slope="2.6"
                        intercept="-1.1"
                      />
                    </feComponentTransfer>
                  </filter>
                </svg>

                {/* DROP INDICATOR */}
                <div className="bloom-bowl-drop-ring">
                  <FiCheck />
                  Buraya bırak
                </div>
              </div>

              {selected.length === 0 && (
                <div className="bloom-empty-hint">
                  Bir malzeme seç ya da kasene sürükle.
                </div>
              )}
            </div>

            {/* LEFT: STEP + INGREDIENTS */}
            <div className="bloom-left">
              <div className="bloom-steps">
                <span className="bloom-steps-label">
                  ADIM {step + 1} / {steps.length}
                </span>

                <h2>{category.title}</h2>

                <div className="bloom-step-actions">
                  <button
                    type="button"
                    className="bloom-step-btn"
                    onClick={goBack}
                    disabled={step === 0}
                  >
                    <FiArrowLeft />
                    Geri
                  </button>

                  {!isLastStep ? (
                    <button
                      type="button"
                      className="bloom-step-btn is-primary"
                      onClick={goNext}
                    >
                      İleri
                      <FiArrowRight />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="bloom-step-btn is-primary"
                      onClick={finishBowl}
                      disabled={selected.length === 0}
                    >
                      Tamamla
                      <FiCheck />
                    </button>
                  )}

                  <button
                    type="button"
                    className="bloom-step-btn"
                    onClick={reset}
                  >
                    <FiRotateCcw />
                    Sıfırla
                  </button>
                </div>
              </div>

            {isReviewing ? (
              <motion.div
                className="bloom-counter bloom-review"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
              >
                <div className="bloom-counter-heading">
                  <div className="bloom-counter-title">
                    <span>KASEN HAZIR</span>

                    <h3>Harika görünüyor!</h3>

                    <p>
                      {selected
                        .map((item) => item.name)
                        .join(" • ")}
                    </p>
                  </div>
                </div>

                <div className="bloom-review-actions">
                  <button
                    type="button"
                    className="bloom-review-pack"
                    onClick={packBowl}
                  >
                    <FiPackage />
                    Kasemi paketle
                  </button>

                  <button
                    type="button"
                    className="bloom-review-change"
                    onClick={closeReview}
                  >
                    <FiEdit2 />
                    Değişiklik yap
                  </button>
                </div>
              </motion.div>
            ) : (
            /* LEFT: GASTRONOM PANS */
            <div className="bloom-counter">
              <div className="bloom-selection-counter">
                <FiCheck />

                <span>
                  {selectedInCategory}
                  {" / "}
                  {category.max}
                  {" seçildi"}
                </span>
              </div>

              {/* INGREDIENT LIST */}
              <div className="bloom-ingredient-row">
                {visibleIngredients.map((ingredient) => {
                  const isSelected = selected.some(
                    (item) => item.id === ingredient.id
                  );

                  const isMultiSelect = ![
                    "base",
                    "protein",
                  ].includes(category.id);

                  const limitReached =
                    isMultiSelect &&
                    selectedInCategory >= category.max;

                  const isDisabled =
                    !isSelected && limitReached;

                  return (
                    <button
                      type="button"
                      key={ingredient.id}
                      className={`bloom-ingredient ${
                        isSelected ? "active" : ""
                      }`}
                      disabled={isDisabled}
                      draggable={false}
                      onPointerDown={(event) =>
                        handlePointerDown(
                          event,
                          ingredient
                        )
                      }
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={clearDrag}
                      onClick={(event) =>
                        handleKeyboardClick(
                          event,
                          ingredient
                        )
                      }
                      aria-pressed={isSelected}
                    >
                      <span className="bloom-pan-photo">
                        <LoadingImage
                          src={ingredient.image}
                          alt=""
                          draggable={false}
                        />

                        {isSelected && (
                          <span className="bloom-pan-check">
                            <FiCheck />
                          </span>
                        )}
                      </span>

                      <strong>
                        {ingredient.name}
                      </strong>

                      <span className="bloom-ingredient-price">
                        +₺{formatPrice(ingredient.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            )}
            </div>

            {/* RIGHT: LIVE RECEIPT */}
            <div className="bloom-live-receipt">
              <OrderReceipt selected={selected} />
            </div>
          </div>

                </motion.div>
              )}
          </AnimatePresence>
        </div>
      </div>

      {/* DRAG PREVIEW */}
      <div
        ref={previewRef}
        className="bloom-drag-preview"
        style={{
          display: "none",
          position: "fixed",
          left: 0,
          top: 0,
          pointerEvents: "none",
          zIndex: 9999,
          willChange: "transform",
        }}
        aria-hidden="true"
      >
        <img
          ref={previewImageRef}
          alt=""
          draggable={false}
        />
      </div>
    </section>
  );
};

export default BowlBuilder;
