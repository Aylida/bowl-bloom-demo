import React, { useCallback, useRef, useState } from "react";
import "../components/shared/SectionDivider.css";
import "../assets/css/editorial-hero.css";
import StudioFooter from "../components/StudioFooter";
import BowlBuilder from "../components/BowlBuilder";
import StudioInspiration from "../components/StudioInspiration";
import { resolveBowlPreset } from "../data/bowlPresets";
import "../assets/css/home.css";
import "../assets/css/studio.css";
import "../assets/css/service.css";
import "./InteractiveMenuDemo.css";

// gastrocosmic.com/interaktif-menu sayfasının başlık menüsü (StudioNav) olmayan hâli.
// Kaynak dosyalar bowl-bloom-main'den kopyalandı; oradaki oluşturucu değişirse buraya yeniden kopyalanmalı.
export default function BowlBuilderPage() {
  const [request] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("preset");
    return id ? resolveBowlPreset(id) : null;
  });
  const [presetRequest, setPresetRequest] = useState(null);
  const [presetError, setPresetError] = useState("");
  const builderRef = useRef(null);
  const handleSelectPreset = (id) => {
    const result = resolveBowlPreset(id);
    if (!result.ok) {
      setPresetError(`${result.name || "Bu kase"} yüklenemedi. ${result.issues.join(" ")}`);
      return;
    }
    setPresetError("");
    setPresetRequest((current) => ({ preset: result.preset, revision: (current?.revision || 0) + 1 }));
  };
  const handlePresetApplied = useCallback(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    builderRef.current?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
  }, []);
  return (
    <div className="interactive-demo-page is-bowl-host">
      <main aria-labelledby="interactive-demo-title">
        <h1 className="interactive-demo-title" id="interactive-demo-title">İnteraktif QR Menü Demosu</h1>
        {request && !request.ok ? <p className="interactive-demo-error" role="alert">Bu hazır kase yüklenemedi. Kendi kasenizi oluşturabilirsiniz.</p> : null}
        <BowlBuilder preset={request?.ok ? request.preset : null} presetRequest={presetRequest} onPresetApplied={handlePresetApplied} builderRef={builderRef} />
        <StudioInspiration onSelectPreset={handleSelectPreset} presetError={presetError} />
      </main>
      <StudioFooter />
    </div>
  );
}
