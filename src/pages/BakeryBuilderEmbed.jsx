import React from "react";
import { MotionConfig } from "framer-motion";
import BakeryBuilder from "../components/BakeryBuilder";
import usePresetRequest from "./usePresetRequest";
import "./BakeryBuilderPage.css";
import "./BakeryBuilderEmbed.css";

export default function BakeryBuilderEmbed() {
  const request = usePresetRequest();
  return (
    <MotionConfig reducedMotion="user">
      <main className="bakery-builder-embed" aria-label="Mobil pastane kutusu oluşturucu">
        {request && !request.ok ? <p className="bakery-builder-error" role="alert">Bu hazır kutu yüklenemedi. Kendi kutunu oluşturabilirsin.</p> : null}
        <BakeryBuilder preset={request?.ok ? request.preset : null} />
      </main>
    </MotionConfig>
  );
}
