import { QRCodeSVG } from "qrcode.react";
import { siteUrl } from "./SiteQr";
import Logo from "./Logo";

// İşletme için: masalara basılacak iki QR kartı. Yazdır'a basınca yalnızca kartlar çıkar.
const CARDS = [
  { path: "/menu", eyebrow: "QR Menü", title: "Menüyü gör", text: "Kameranla okut, menümüz telefonunda açılsın." },
  { path: "/bowl", eyebrow: "Bowl Oluştur", title: "Kendi bowl'unu yap", text: "Kameranla okut, malzemeleri seç, bowl'unu oluştur." },
];

export default function QrPage() {
  return (
    <section className="wrap qr-page">
      <div className="qr-page-head">
        <div>
          <h1>Masa QR kartları</h1>
          <p className="muted">Her QR yalnızca kendi sayfasını açar. Yazdırıp masalara koyabilirsin.</p>
        </div>
        <button type="button" className="btn primary" onClick={() => window.print()}>
          Yazdır
        </button>
      </div>

      <div className="qr-print-grid">
        {CARDS.map((c) => {
          const url = siteUrl(c.path);
          return (
            <article className="qr-print-card" key={c.path}>
              <div className="qr-print-brand">
                <Logo size={30} />
                Bowl Bloom
              </div>
              <p className="eyebrow">{c.eyebrow}</p>
              <h2>{c.title}</h2>
              <div className="qr-print-code">
                <QRCodeSVG value={url} size={220} level="M" fgColor="#1d2a21" bgColor="#ffffff" marginSize={0} title={`${c.eyebrow} QR kodu`} />
              </div>
              <p className="qr-print-text">{c.text}</p>
              <code className="qr-print-url">{url.replace(/^https?:\/\//, "")}</code>
            </article>
          );
        })}
      </div>
    </section>
  );
}
