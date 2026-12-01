import React from "react";
import BrandLoader from "./BrandLoader";

export default function ImageStatus({ status }) {
  return <span className="brand-image-status" data-image-status={status} aria-hidden={status === "ready" || undefined}>
    {status === "loading" ? <BrandLoader announce={false} label="Görsel yükleniyor…" /> : status === "error" ? <span className="brand-image-error" role="status">Görsel yüklenemedi.</span> : null}
  </span>;
}
