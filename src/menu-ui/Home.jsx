import "./menu-ui.css";

// Ana sayfa: tam ekran fotoğraf, işletme adı ve iki büyük buton.
// Fotoğraflar ve butonlar src/business.js > home'dan gelir.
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

      <header className="home-top">
        <h1 className="home-name">{business.name}</h1>
        {business.tagline && <p className="home-tagline">{business.tagline}</p>}
      </header>

      <nav className="home-actions" aria-label="Başla">
        {h.actions.map((a, i) => (
          <a key={a.href} href={a.href} className={`home-btn${i === 0 ? " primary" : ""}`}>
            {a.label}
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        ))}
      </nav>
    </div>
  );
}
