import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { APP_BASE } from "../lib/base";

/* global __LAN_HOST__ */

// QR'ın açacağı adres (path: "/menu", "/bowl"):
// 1) VITE_SITE_URL tanımlıysa o (yayındaki adres),
// 2) bilgisayarda localhost'tan açıldıysa aynı Wi-Fi'deki telefonların açabileceği http://<ip>:<port>,
// 3) aksi halde sitenin kendi adresi.
export function siteUrl(sub = "/") {
  const path = APP_BASE + sub;
  const configured = import.meta.env.VITE_SITE_URL;
  if (configured) return configured.replace(/\/$/, "") + path;
  const { protocol, hostname, port, origin } = window.location;
  const local = hostname === "localhost" || hostname === "127.0.0.1";
  if (local && typeof __LAN_HOST__ !== "undefined" && __LAN_HOST__) {
    return `${protocol}//${__LAN_HOST__}${port ? `:${port}` : ""}${path}`;
  }
  return `${origin}${path}`;
}

export default function SiteQr({ path = "/menu" }) {
  const url = siteUrl(path);
  const [copied, setCopied] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("Kopyalandı");
    } catch {
      setCopied("Kopyalanamadı");
    }
    setTimeout(() => setCopied(""), 1800);
  };

  const share = async () => {
    try {
      await navigator.share({ title: "Bowl Bloom", text: "Bowl Bloom menüsü", url });
    } catch {
      /* kullanıcı vazgeçti */
    }
  };

  return (
    <section className="qr-card" aria-labelledby="qr-title">
      <div className="qr-box">
        <QRCodeSVG value={url} size={164} level="M" fgColor="#1d2a21" bgColor="#fffdf8" marginSize={0} title="Bowl Bloom QR kodu" />
      </div>
      <div className="qr-copy">
        <p className="eyebrow light">Masadaki QR</p>
        <h2 id="qr-title">Menüyü telefonundan aç</h2>
        <p>Kameranla okut, menü doğrudan açılsın. Arkadaşınla da paylaşabilirsin.</p>
        <code className="qr-url">{url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</code>
        <div className="qr-actions">
          <button type="button" className="btn light" onClick={copy}>
            {copied || "Bağlantıyı kopyala"}
          </button>
          {typeof navigator !== "undefined" && navigator.share && (
            <button type="button" className="btn outline-light" onClick={share}>
              Paylaş
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
