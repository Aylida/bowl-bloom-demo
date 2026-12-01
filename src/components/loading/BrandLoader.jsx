import React from "react";
import "./loading.css";

export function BrandSymbol({ className = "" }) {
  return <img className={className} src="/assets/logo/gc-icon-192.png" width="192" height="192" alt="" />;
}

export default function BrandLoader({ label = "Yükleniyor…", page = false, announce = true }) {
  const Element = page ? "div" : "span";
  return <Element className={`brand-loader${page ? " brand-loader-page" : ""}`} role={announce ? "status" : undefined} aria-live={announce ? "polite" : undefined} aria-hidden={!announce || undefined}>
    <span className="brand-loader-art" aria-hidden="true">
      <span className="brand-loader-halo" />
      <span className="brand-loader-orbit" />
      <BrandSymbol className="brand-loader-symbol" />
    </span>
    <span className={page ? "brand-loader-label" : "brand-loader-sr-only"}>{label}</span>
  </Element>;
}
