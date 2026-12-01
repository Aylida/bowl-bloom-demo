import React from "react";
import { MotionConfig } from "framer-motion";
import BakeryBuilder from "../components/BakeryBuilder";
import usePresetRequest from "./usePresetRequest";
import { useLang } from "../lib/i18n";
import "./BakeryBuilderPage.css";

export default function BakeryBuilderPage() {
  const request = usePresetRequest();
  const { t } = useLang();
  return (
    <MotionConfig reducedMotion="user">
      <main className="bakery-builder-page">
        {request && !request.ok ? <p className="bakery-builder-error" role="alert">{t("presetError")}</p> : null}
        <BakeryBuilder preset={request?.ok ? request.preset : null} />
      </main>
    </MotionConfig>
  );
}
