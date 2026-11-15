import { useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { business } from "../data/business";
import { isLocalHost, publicOrigin } from "../lib/links";
import Icon from "../components/Icon";

// İşletme sahibi için: masalara basılacak QR kartı. Menüde bağlantısı yok, /qr adresinden açılır.
export default function QrCard() {
  const [table, setTable] = useState("");
  const origin = publicOrigin();
  const target = `${origin}/${table ? `?masa=${table}` : ""}`;
  // localhost'tan açıldı ve Wi-Fi adresi bulunamadıysa QR telefondan açılamaz.
  const unreachable = isLocalHost() && new URL(origin).hostname === window.location.hostname;

  return (
    <div className="qr-page">
      <div className="qr-tools">
        <Link to="/" className="text-link">
          <Icon name="back" size={18} /> Siteye dön
        </Link>
        <h1>Masa QR kartı</h1>
        <p>Masa numarası yazarsan müşteri siteyi açınca üstte masası görünür. Boş bırakırsan genel kart olur.</p>
        <label className="field">
          <span>Masa numarası</span>
          <input
            inputMode="numeric"
            maxLength={3}
            placeholder="Örn. 5"
            value={table}
            onChange={(e) => setTable(e.target.value.replace(/\D/g, ""))}
          />
        </label>
        <button type="button" className="button" onClick={() => window.print()}>
          <Icon name="print" size={18} /> Yazdır
        </button>
        <p className="qr-url">
          QR'ın açtığı adres: <code>{target}</code>
        </p>
        {unreachable && (
          <p className="warning">
            Bu adres yalnızca bu bilgisayarda çalışır, telefon açamaz. Bilgisayarın Wi-Fi adresini bulamadım.
          </p>
        )}
        {import.meta.env.DEV && !unreachable && (
          <p className="hint">
            Şu an bilgisayarının Wi-Fi adresini kullanıyor. Aynı ağdaki bir telefonla okutup deneyebilirsin. Site
            yayına alınınca QR kendiliğinden gerçek adresi gösterir.
          </p>
        )}
      </div>

      <article className="qr-card" aria-label="Yazdırılacak kart">
        <img src="/favicon.svg" alt="" width="48" height="48" />
        <h2>{business.name}</h2>
        <p>Menüyü görmek ve kendi kaseni oluşturmak için okut</p>
        <div className="qr-code">
          <QRCodeSVG value={target} size={220} level="M" fgColor="#243728" bgColor="#ffffff" marginSize={2} />
        </div>
        {table && <span className="qr-table">Masa {table}</span>}
        <small>Telefonunun kamerasını QR koda tut</small>
      </article>
    </div>
  );
}
