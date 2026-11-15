import { Link } from "react-router-dom";
import { business, hours, signatureBowls, favoriteIds, formatPrice } from "../data/business";
import { openStatus, todaysHours } from "../lib/hours";
import { mapsHref, phoneHref, whatsappHref } from "../lib/links";
import { BowlImage } from "../components/BowlCard";
import Icon from "../components/Icon";

export default function Home() {
  const status = openStatus(hours);
  const today = todaysHours(hours);
  const favorites = favoriteIds.map((id) => signatureBowls.find((b) => b.id === id)).filter(Boolean);

  return (
    <>
      <section className="hero">
        <img
          className="hero-image"
          src="/assets/banner/three-bowls-linen-1200.webp"
          srcSet="/assets/banner/three-bowls-linen-600.webp 600w, /assets/banner/three-bowls-linen-1200.webp 1200w"
          sizes="(min-width: 760px) 720px, 100vw"
          alt="Keten örtü üzerinde üç renkli kase"
          width="1200"
          height="800"
          fetchPriority="high"
        />
        <div className="hero-copy">
          <span className={`status ${status.open ? "is-open" : "is-closed"}`}>
            <i aria-hidden="true" /> {status.text}
          </span>
          <h1>{business.tagline}</h1>
          <p>{business.intro}</p>
        </div>
      </section>

      <section className="actions" aria-label="Hızlı erişim">
        <Link to="/kase" className="action action-primary">
          <Icon name="bowl" size={26} />
          <span>
            <strong>Kendi kaseni yap</strong>
            <small>Tabanından sosuna sen seç</small>
          </span>
          <Icon name="arrow" size={20} />
        </Link>
        <Link to="/menu" className="action">
          <Icon name="menu" />
          <strong>Menü</strong>
        </Link>
        <a href={mapsHref} target="_blank" rel="noreferrer" className="action">
          <Icon name="pin" />
          <strong>Yol tarifi</strong>
        </a>
        {phoneHref && (
          <a href={phoneHref} className="action">
            <Icon name="phone" />
            <strong>Ara</strong>
          </a>
        )}
        {whatsappHref && (
          <a href={whatsappHref} target="_blank" rel="noreferrer" className="action">
            <Icon name="chat" />
            <strong>WhatsApp</strong>
          </a>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Favoriler</h2>
          <Link to="/menu" className="text-link">
            Tüm menü →
          </Link>
        </div>
        <div className="rail">
          {favorites.map((bowl, i) => (
            <Link key={bowl.id} to={`/menu#${bowl.id}`} className="rail-item">
              <BowlImage image={bowl.image} alt={bowl.name} eager={i < 2} />
              <span>{bowl.name}</span>
              <small>{formatPrice(bowl.price)}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <Link to="/kase" className="promo">
          <img
            src="/assets/banner/floating-terracotta-600.webp"
            srcSet="/assets/banner/floating-terracotta-600.webp 600w, /assets/banner/floating-terracotta-1200.webp 1200w"
            sizes="(min-width: 760px) 720px, 100vw"
            alt="Kasenin üstünde katman katman süzülen malzemeler"
            width="600"
            height="335"
            loading="lazy"
          />
          <div>
            <h2>Katman katman, tam istediğin gibi.</h2>
            <p>Malzemeleri seç, kasenin oluşmasını izle, fiyatını anında gör.</p>
            <span className="button">Kaseni oluştur</span>
          </div>
        </Link>
      </section>

      <section className="section info" id="iletisim">
        <h2>Ziyaret et</h2>
        <div className="info-card">
          <Icon name="clock" />
          <div>
            <h3>Çalışma saatleri</h3>
            <ul className="hours">
              {hours.map((row) => (
                <li key={row.label} className={row === today ? "is-today" : undefined}>
                  <span>{row.label}</span>
                  <span>
                    {row.open} – {row.close}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <a className="info-card" href={mapsHref} target="_blank" rel="noreferrer">
          <Icon name="pin" />
          <div>
            <h3>Adres</h3>
            <p>{business.address}</p>
            <span className="text-link">Haritada aç →</span>
          </div>
        </a>
      </section>

      {business.demoNote && <p className="demo-note">{business.demoNote}</p>}
    </>
  );
}
