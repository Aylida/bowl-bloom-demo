
import React from "react";
import { motion } from "framer-motion";
import { FiCheck } from "react-icons/fi";

const GROUPS = [
  { id: "base", label: "TABAN" },
  { id: "protein", label: "PROTEİN" },
  { id: "toppings", label: "MALZEMELER" },
  { id: "meze", label: "MEZE" },
  { id: "sauce", label: "SOS" },
];

const formatPrice = (value) =>
  Number(value || 0).toLocaleString("tr-TR", {
    maximumFractionDigits: 2,
  });

export const getBowlTotal = (selected) => selected.reduce((sum, item) => sum + Number(item.price || 0), 0);

export default function OrderReceipt({ selected = [] }) {
  const total = getBowlTotal(selected);

  return (
    <motion.aside
      className="bloom-receipt"
      initial={{
        opacity: 0,
        x: 95,
        rotate: 5,
        scale: 0.95,
      }}
      animate={{
        opacity: 1,
        x: 0,
        rotate: 1.5,
        scale: 1,
      }}
      exit={{
        opacity: 0,
        x: 70,
        scale: 0.95,
      }}
      transition={{
        type: "spring",
        stiffness: 110,
        damping: 20,
        delay: 0.35,
      }}
      aria-label="Kase fişin"
    >
      <div className="bloom-receipt-header">
        <span className="bloom-receipt-mark">✳</span>
        <h3>BOWL BLOOM</h3>
        <p>TAZE ESERİN</p>
      </div>

      <div className="bloom-receipt-divider" />

      <div className="bloom-receipt-items">
        {selected.length === 0 && (
          <p className="bloom-receipt-empty">
            Henüz malzeme eklenmedi.
          </p>
        )}

        {GROUPS.map((group) => {
          const items = selected.filter(
            (item) => item.category === group.id
          );

          if (items.length === 0) return null;

          return (
            <div
              className="bloom-receipt-group"
              key={group.id}
            >
              <h4>{group.label}</h4>

              {items.map((item) => (
                <motion.div
                  className="bloom-receipt-item"
                  key={item.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <span>{item.name}</span>
                  <span>
                    ₺{formatPrice(item.price)}
                  </span>
                </motion.div>
              ))}
            </div>
          );
        })}
      </div>

      <div className="bloom-receipt-divider" />

      <div className="bloom-receipt-total">
        <span>TOPLAM</span>
        <strong>₺{formatPrice(total)}</strong>
      </div>

      <div className="bloom-receipt-footer">
        <FiCheck />
        <span>Taze hazırlandı, sadece senin için.</span>
      </div>
    </motion.aside>
  );
}
