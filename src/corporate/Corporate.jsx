import { useEffect, useState } from "react";
import PhotoBowl, { BowlFilters } from "../components/bowl/PhotoBowl";
import { bowlBases, bowlMezes, bowlProteins, bowlToppings, bowlGarnishes, bowlSauces } from "../data/bowlIngredients";
import { findIn } from "../data/menu";
import { corporate as c } from "./content";
import "./corporate.css";
import { appHref } from "../lib/base";

// Bowl Bloom kurumsal sitesi (/kurumsal). Renkler ve ad src/business.js'den.

const SAMPLE_BOWL = {
  base: findIn(bowlBases, "quinoa"),
  mezes: ["greek-yogurt", "avocado-dressing", "truffle-mayo"].map((id) => findIn(bowlMezes, id)),
  protein: findIn(bowlProteins, "salmon"),
  extras: ["avocado", "cherry-tomato", "baby-corn", "broccoli"].map((id) => findIn(bowlToppings, id)),
  garnish: [findIn(bowlGarnishes, "sesame-seeds")],
  sauces: [findIn(bowlSauces, "tahini")],
};

export default function Corporate({ business }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = business.theme;
  const vars = { "--cp-brand": t.brand, "--cp-cream": t.onBrand, "--cp-gold": t.accent };

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [open]);

  return (
    <div className="cp" style={vars}>
      <header className={`cp-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="cp-wrap cp-header-in">
          <a href={appHref("/")} className="cp-logo">{business.name}</a>
          <nav className="cp-nav" aria-label="Ana menü">
            {c.nav.map((n) => (
              <a key={n.href} href={n.href}>{n.label}</a>
            ))}
          </nav>
          <a href={appHref("/menu")} className="cp-btn small cp-header-cta">Menü</a>
          <button type="button" className="cp-burger" aria-label="Menüyü aç" aria-expanded={open} onClick={() => setOpen(true)}>
            <span /><span />
          </button>
        </div>
      </header>

      {open && (
        <div className="cp-drawer" role="dialog" aria-modal="true" aria-label="Menü">
          <div className="cp-drawer-top">
            <span className="cp-logo">{business.name}</span>
            <button type="button" className="cp-close" aria-label="Kapat" onClick={() => setOpen(false)}>×</button>
          </div>
          <nav>
            {c.nav.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>
            ))}
          </nav>
          <div className="cp-drawer-actions">
            <a href={appHref("/menu")} className="cp-btn light">Menüyü gör</a>
            <a href={appHref("/bowl")} className="cp-btn outline-light">Bowl'unu oluştur</a>
          </div>
        </div>
      )}

      {/* Giriş */}
      <section className="cp-hero">
        <div className="cp-wrap cp-hero-grid">
          <div className="cp-hero-copy">
            <p className="cp-eyebrow">{c.hero.eyebrow}</p>
            <h1>{c.hero.title}</h1>
            <p className="cp-lead">{c.hero.text}</p>
            <div className="cp-actions">
              <a href={appHref("/menu")} className="cp-btn">Menüyü gör</a>
              <a href={appHref("/bowl")} className="cp-btn outline">Bowl'unu oluştur</a>
            </div>
          </div>
          <figure className="cp-hero-photo">
            <img src={business.home.photoDesktop} alt={business.home.photoAlt} />
          </figure>
        </div>
      </section>

      {/* Rakamlar */}
      <section className="cp-stats" aria-label="Menüden rakamlar">
        <div className="cp-wrap cp-stats-grid">
          {c.stats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Hakkımızda */}
      <section id="hakkimizda" className="cp-sec">
        <div className="cp-wrap cp-split">
          <div className="cp-bowl-art">
            <PhotoBowl sel={SAMPLE_BOWL} label="Kinoa, somon ve taze sebzelerle bir Bowl Bloom bowl'u" />
          </div>
          <div>
            <p className="cp-eyebrow">{c.about.eyebrow}</p>
            <h2>{c.about.title}</h2>
            {c.about.paragraphs.map((p) => (
              <p key={p.slice(0, 20)} className="cp-text">{p}</p>
            ))}
            <ul className="cp-values">
              {c.values.map((v) => (
                <li key={v.title}>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Konsept */}
      <section id="konsept" className="cp-sec cp-dark">
        <div className="cp-wrap">
          <p className="cp-eyebrow">{c.concept.eyebrow}</p>
          <h2>{c.concept.title}</h2>
          <ol className="cp-steps">
            {c.concept.steps.map((s) => (
              <li key={s.n}>
                <span className="cp-step-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="cp-actions">
            <a href={appHref("/bowl")} className="cp-btn light">Bowl'unu oluştur</a>
            <a href={appHref("/menu")} className="cp-btn outline-light">Menüyü gör</a>
          </div>
        </div>
      </section>

      {/* Şubeler */}
      <section id="subeler" className="cp-sec">
        <div className="cp-wrap">
          <p className="cp-eyebrow">Şubeler</p>
          <h2>Sana en yakın Bowl Bloom.</h2>
          <div className="cp-cards">
            {c.branches.map((b) => (
              <article key={b.name} className="cp-card">
                <h3>{b.name}</h3>
                <p>{b.address}</p>
                <p className="cp-muted">{b.hours}</p>
                <a className="cp-link" href={`https://www.google.com/maps/search/${encodeURIComponent(b.address)}`} target="_blank" rel="noreferrer">
                  Yol tarifi al →
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Kurumsal hizmetler */}
      <section id="kurumsal" className="cp-sec cp-soft">
        <div className="cp-wrap">
          <p className="cp-eyebrow">{c.services.eyebrow}</p>
          <h2>{c.services.title}</h2>
          <div className="cp-cards">
            {c.services.items.map((s, i) => (
              <article key={s.title} className="cp-card">
                <span className="cp-step-n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <a className="cp-link" href="#iletisim">Teklif iste →</a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* İletişim */}
      <section id="iletisim" className="cp-sec">
        <div className="cp-wrap cp-split cp-contact">
          <div>
            <p className="cp-eyebrow">{c.contact.eyebrow}</p>
            <h2>{c.contact.title}</h2>
            <dl className="cp-dl">
              <div><dt>E-posta</dt><dd><a href={`mailto:${c.contact.email}`}>{c.contact.email}</a></dd></div>
              <div><dt>Telefon</dt><dd>{c.contact.phone}</dd></div>
              <div><dt>Instagram</dt><dd>{c.contact.instagram}</dd></div>
            </dl>
          </div>
          <ContactForm topics={c.contact.topics} />
        </div>
      </section>

      <footer className="cp-footer">
        <div className="cp-wrap cp-footer-grid">
          <div>
            <span className="cp-logo">{business.name}</span>
            <p>{business.tagline}</p>
          </div>
          <nav aria-label="Alt menü">
            {c.nav.map((n) => (
              <a key={n.href} href={n.href}>{n.label}</a>
            ))}
            <a href={appHref("/menu")}>QR Menü</a>
            <a href={appHref("/bowl")}>Bowl Oluştur</a>
          </nav>
        </div>
        <div className="cp-wrap cp-footer-bottom">
          <span>© {new Date().getFullYear()} {business.name}</span>
          <span>Örnek site · şube ve iletişim bilgileri temsilidir</span>
        </div>
      </footer>

      <BowlFilters />
    </div>
  );
}

function ContactForm({ topics }) {
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <div className="cp-form cp-sent">
        <h3>Teşekkürler!</h3>
        <p>Mesajın alındı. Örnek site olduğu için bir yere iletilmedi.</p>
        <button type="button" className="cp-btn outline" onClick={() => setSent(false)}>Yeni mesaj</button>
      </div>
    );
  }
  return (
    <form className="cp-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <label>
        Ad soyad
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        E-posta
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Konu
        <select name="topic" defaultValue={topics[0]}>
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>
        Mesaj
        <textarea name="message" rows="4" required />
      </label>
      <button type="submit" className="cp-btn">Gönder</button>
    </form>
  );
}
