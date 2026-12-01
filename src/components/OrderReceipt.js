import React from "react";
import { GIFT_NOTE_PRICE, formatPrice, productById } from "../data/products";
import { useLang } from "../lib/i18n";

// Kutudaki ürünleri adetleriyle gruplayan fiş.
export default function OrderReceipt({ box, items, extras = [], ribbon, note, total, title }) {
  const { t, tr } = useLang();
  const groups = [];
  for (const id of items) {
    const existing = groups.find((group) => group.id === id);
    if (existing) existing.qty += 1;
    else groups.push({ id, qty: 1 });
  }
  // Soslar ürün başına: aynı sos birden çok ürüne döküldüyse tek satırda adediyle yazılır.
  const sauceGroups = [];
  for (const extra of extras) {
    const existing = sauceGroups.find((group) => group.extra.id === extra.id);
    if (existing) existing.qty += 1;
    else sauceGroups.push({ extra, qty: 1 });
  }
  const hasNote = Boolean(note && note.trim());
  return (
    <div className="bk-receipt" aria-label={t("receiptSummary")}>
      <p className="bk-receipt-title">{title || t("receiptTitle")}</p>
      <ul>
        {box ? <li><span>{tr(box, "label")}</span><span>{formatPrice(box.price)}</span></li> : <li className="bk-receipt-muted"><span>{t("noBox")}</span><span>—</span></li>}
        {groups.map(({ id, qty }) => {
          const product = productById[id];
          return <li key={id}><span>{qty > 1 ? `${qty} × ` : ""}{tr(product)}</span><span>{formatPrice(product.price * qty)}</span></li>;
        })}
        {sauceGroups.map(({ extra, qty }) => <li key={extra.id}><span>{qty > 1 ? `${qty} × ` : ""}{tr(extra)}</span><span>{formatPrice(extra.price * qty)}</span></li>)}
        {ribbon && <li className="bk-receipt-muted"><span>{t("ribbonLine", { name: tr(ribbon, "label") })}</span><span>{t("gift")}</span></li>}
        {hasNote && <li><span>{t("noteCard")}</span><span>{formatPrice(GIFT_NOTE_PRICE)}</span></li>}
      </ul>
      {hasNote && <p className="bk-receipt-note">“{note.trim()}”</p>}
      <p className="bk-receipt-total"><span>{t("total")}</span><strong>{formatPrice(total)}</strong></p>
    </div>
  );
}
