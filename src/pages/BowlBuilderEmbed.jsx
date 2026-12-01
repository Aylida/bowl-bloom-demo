import React, { useState } from "react";
import { MotionConfig } from "framer-motion";
import BowlBuilder from "../components/BowlBuilder";
import { resolveBowlPreset } from "../data/bowlPresets";
import "./BowlBuilderEmbed.css";

export default function BowlBuilderEmbed() {
  const [request] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("preset");
    return id ? resolveBowlPreset(id) : null;
  });
  const [total, setTotal] = useState(0);
  return (
    <MotionConfig reducedMotion="user">
      <main className="bowl-builder-embed" aria-labelledby="embed-title">
        <h1 className="bowl-builder-embed-title" id="embed-title">Kendi Kaseni Oluştur</h1>
        {request && !request.ok ? <p className="bowl-builder-embed-error" role="alert">Bu hazır kase yüklenemedi. Kendi kasenizi oluşturabilirsiniz.</p> : null}
        <BowlBuilder preset={request?.ok ? request.preset : null} onTotalChange={setTotal} />
        <div className="bowl-builder-embed-total" role="status" aria-live="polite" aria-atomic="true"><span>TOPLAM</span><strong>₺{total.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}</strong></div>
      </main>
    </MotionConfig>
  );
}
