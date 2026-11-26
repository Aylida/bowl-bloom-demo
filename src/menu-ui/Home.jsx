import "./menu-ui.css";

// Ana sayfa: tam ekran fotoğraf, işletme adı ve iki büyük buton.
// Fotoğraflar ve butonlar src/business.js > home'dan gelir.
// Web sitesinin adresi (site/ klasörü). Canlıda VITE_SITE_URL ile verilir.
const SITE_URL =
  import.meta.env.VITE_SITE_URL ||
  (import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:3004` : "/bowlbloom/");

export default function Home({ business }) {
  const t = business.theme;
  const h = business.home;
  const vars = { "--mu-brand": t.brand, "--mu-on-brand": t.onBrand, "--mu-accent": t.accent };

  return (
    <div className="home" style={vars}>
      <picture className="home-photo">
        <source media="(min-aspect-ratio: 1/1)" srcSet={h.photoDesktop} />
        <img src={h.photoMobile} alt={h.photoAlt} />
      </picture>

      <a className="home-site" href={SITE_URL}>Siteye git <span aria-hidden="true">↗</span></a>

      <div className="home-center">
      <header className="home-top">
        <h1 className="home-name">{business.name}</h1>
        {business.tagline && <p className="home-tagline">{business.tagline}</p>}
      </header>

      <nav className="home-actions" aria-label="Başla">
        {h.actions.map((a) => (
          <a key={a.href} href={a.href} className="home-btn">
            {a.label}
          </a>
        ))}
      </nav>
      </div>
    </div>
  );
}
