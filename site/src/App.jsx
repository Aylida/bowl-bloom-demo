import { Fragment, useEffect, useState } from "react";
import {
  BUILDER_URL, brand, branches, city, contact, favorites, franchise, hero, images, kitchen, moments, nav,
  services, signature, steps, wraps,
} from "./content";
import { useProgress, useReveal } from "./motion";

/* ============================================================
   Ortak parçalar
   ============================================================ */

// Telefon için küçük, geniş ekran için büyük görsel. pos: kırpılırken odak noktası (object-position).
// Görsel yüklenene kadar arkasında bulanık ön izlemesi görünür.
function Photo({ image, sizes = "100vw", eager = false, pos }) {
  const style = { objectPosition: pos || "50% 50%" };
  if (image.blur) Object.assign(style, { backgroundImage: `url(${image.blur})`, backgroundPosition: pos || "50% 50%" });
  return (
    <img
      className="ph"
      src={image.src}
      srcSet={`${image.sm} 800w, ${image.src} 1600w`}
      sizes={sizes}
      alt={image.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={style}
    />
  );
}

// Görsel + açıklama. Oran çerçevede (.frame); görsel object-fit: cover ile kesilir, hiç esnemez.
// ratio: "169" | "219" | "45" | "11" | "34" (CSS'te .r-169 vb.); bölümler gerekirse ekran genişliğine göre değiştirir.
function Fig({ image, ratio, pos, sizes, caption, className = "", style }) {
  return (
    <figure className={`fig ${className}`} style={style}>
      <div className={`frame r-${ratio}`}><Photo image={image} pos={pos} sizes={sizes} /></div>
      {caption && <figcaption className="cap">{caption}</figcaption>}
    </figure>
  );
}

function Arrow({ dir = "right" }) {
  const rotate = { right: 0, down: 90, up: -90 }[dir];
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Bölüm başı küçük etiket (12px, büyük harf)
const Label = ({ children }) => <p className="label">{children}</p>;

// Başlığı kelimelere böler; girişte kelimeler sırayla yükselir (yalnızca hero).
function Words({ text }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="w"><span style={{ "--i": i }}>{w}</span></span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

const tl = new Intl.NumberFormat("tr-TR");

/* ============================================================
   Üst şerit: hero üzerinde şeffaf, aşağı inince koyu zeytin.
   Aşağı kaydırırken gizlenir, yukarı kaydırınca geri gelir.
   ============================================================ */
function Header() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > 400 && y > last + 4 ? true : y < last - 4 ? false : (h) => h);
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header className={`hd${solid || open ? " is-solid" : ""}${hidden && !open ? " is-hidden" : ""}`}>
      <div className="wrap hd-in">
        <a className="logo" href="#top" onClick={() => setOpen(false)}>Bowl Bloom</a>
        <nav className={`hd-nav${open ? " is-open" : ""}`} aria-label="Hızlı gidiş">
          {nav.map((n, i) => (
            <a key={n.href} href={n.href} style={{ "--i": i }} onClick={() => setOpen(false)}>{n.label}</a>
          ))}
        </nav>
        <button type="button" className="hd-toggle" aria-expanded={open} aria-label={open ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setOpen((o) => !o)}>
          <span /><span />
        </button>
      </div>
      <span className="hd-progress" aria-hidden="true" />
    </header>
  );
}

/* ============================================================
   Bölümler (sıra ve fon rengi tasarım planındaki gibi)
   F = tam ekran fotoğraf, C = krem, K = koyu zeytin, S = açık kum
   ============================================================ */

// 1 · F — Giriş: tam ekran fotoğraf, solda başlık ve butonlar
function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg"><Photo image={images.counter} eager pos="35% 50%" /></div>
      <div className="wrap grid hero-in">
        <div className="hero-copy">
          <p className="label hero-fade" style={{ "--d": "0ms" }}>{hero.eyebrow}</p>
          <h1><Words text={hero.title} /></h1>
          <p className="hero-text hero-fade" style={{ "--d": "650ms" }}>{hero.text}</p>
          <div className="actions hero-fade" style={{ "--d": "800ms" }}>
            <a className="btn" href="/menu">Menüyü incele<Arrow /></a>
            <a className="btn ghost" href={BUILDER_URL}>Bowl'unu oluştur</a>
          </div>
        </div>
      </div>
    </section>
  );
}

// 2 · C — Marka cümlesi + 4 rakam
function Brand() {
  return (
    <section className="sec t-cream brand">
      <div className="wrap grid">
        <div className="brand-copy reveal">
          <Label>{brand.eyebrow}</Label>
          <p className="statement">{brand.statement}</p>
        </div>
        <dl className="stats">
          {brand.stats.map((s, i) => (
            <div key={s.label} className="reveal" style={{ "--i": i }}><dt>{s.value}</dt><dd>{s.label}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}

// 3 · K — Mutfağımız: büyük dikey görsel (7 kolon) + sağda yazı ve küçük kare (4 kolon).
// Kare, büyük görselin alt kenarıyla hizalı.
function Kitchen() {
  return (
    <section id="mutfak" className="sec t-green kitchen">
      <div className="wrap grid">
        <Fig className="kitchen-big reveal" image={images.drizzle} ratio="45" pos="50% 60%" sizes="(min-width: 1024px) 50vw, 100vw" caption={kitchen.caption} />
        <div className="kitchen-copy reveal">
          <Label>{kitchen.eyebrow}</Label>
          <h2>{kitchen.title}</h2>
          {kitchen.paragraphs.map((p) => <p key={p} className="body">{p}</p>)}
        </div>
        <Fig className="kitchen-small reveal" image={images.prep} ratio="11" pos="45% 50%" sizes="(min-width: 1024px) 28vw, 50vw" caption={kitchen.smallCaption} />
      </div>
    </section>
  );
}

// 4 · S — Bowl'un katmanları: solda liste ve buton (4 kolon), sağda büyük görsel (7 kolon), üst kenarlar hizalı.
function Steps() {
  return (
    <section className="sec t-sand steps">
      <div className="wrap grid">
        <div className="steps-copy reveal">
          <Label>{steps.eyebrow}</Label>
          <h2>{steps.title}</h2>
          <ol className="steps-list">
            {steps.items.map((s) => (
              <li key={s.n}><span className="steps-n">{s.n}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>
            ))}
          </ol>
          <a className="btn" href={BUILDER_URL}>{steps.cta}<Arrow /></a>
        </div>
        <Fig className="steps-big reveal" image={images.bar} ratio="45" pos="40% 50%" sizes="(min-width: 1024px) 55vw, 100vw" />
      </div>
    </section>
  );
}

// 5 ve 10 · F — Tam ekran fotoğraf anı: kenardan kenara, altında tek açıklama
function Moment({ image, caption, pos, next }) {
  return (
    <section className={`moment t-${next}`}>
      <div className="frame r-219 moment-frame"><Photo image={image} pos={pos} sizes="100vw" /></div>
      <p className="wrap cap">{caption}</p>
    </section>
  );
}

// 6 · C — Sevilenler: solda tek ürün görseli (5 kolon), sağda menü listesi (6 kolon)
function Favorites() {
  return (
    <section className="sec t-cream favs">
      <div className="wrap grid">
        <Fig className="favs-art reveal" image={images.bowlBrand} ratio="45" pos="58% 50%" sizes="(min-width: 1024px) 40vw, 100vw" caption={favorites.caption} />
        <div className="favs-copy reveal">
          <Label>{favorites.eyebrow}</Label>
          <h2>{favorites.title}</h2>
          <p className="body">{favorites.text}</p>
          <ul className="favs-list">
            {favorites.items.map((b) => (
              <li key={b.name}>
                <div className="favs-row"><h3>{b.name}</h3><span className="favs-dots" aria-hidden="true" /><span className="favs-price">{tl.format(b.price)} ₺</span></div>
                <p>{b.parts.join(" · ")}</p>
              </li>
            ))}
          </ul>
          <a className="link" href="/menu">Tüm menü <Arrow /></a>
        </div>
      </div>
    </section>
  );
}

// 7 · K — İmza bowl: yarı ekran görsel (kenara dayalı), yarı ekran yazı
function Signature() {
  return (
    <section className="t-green signature">
      <div className="signature-art reveal"><div className="frame r-11"><Photo image={images.signature} pos="74% 50%" sizes="(min-width: 1024px) 50vw, 100vw" /></div></div>
      <div className="signature-copy reveal">
        <Label>{signature.eyebrow}</Label>
        <h2>{signature.title}</h2>
        <p className="body">{signature.text}</p>
        <span className="signature-note">{signature.note}</span>
      </div>
    </section>
  );
}

// 8 · S — Dürümler: büyük görsel (8 kolon) + sağda üst üste iki küçük (4 kolon).
// Küçükler büyüğün üst ve alt kenarına tam hizalı (yan sütun büyüğün yüksekliğini paylaşır).
function Wraps() {
  return (
    <section className="sec t-sand wraps">
      <div className="wrap grid">
        <div className="wraps-head reveal">
          <Label>{wraps.eyebrow}</Label>
          <h2>{wraps.title}</h2>
        </div>
        <p className="wraps-text body reveal">{wraps.text}</p>
        <Fig className="wraps-big reveal" image={images[wraps.big.image]} ratio="45" sizes="(min-width: 1024px) 60vw, 100vw" caption={wraps.big.caption} />
        <div className="wraps-side">
          {wraps.small.map((w, i) => (
            <Fig key={w.image} className="reveal" style={{ "--i": i + 1 }} image={images[w.image]} ratio="45" sizes="(min-width: 1024px) 28vw, 50vw" caption={w.caption} />
          ))}
        </div>
      </div>
    </section>
  );
}

// 9 · C — Şehirde: bütün görseller aynı yükseklikte; şerit sağdan sola yavaşça akar, üzerine gelince durur.
// "Hareketi azalt" açıksa akmaz, parmakla kaydırılır.
function City() {
  const row = (copy) => city.items.map((c) => (
    <figure key={`${copy}-${c.image}`} className="city-item" aria-hidden={copy ? "true" : undefined}>
      <div className="frame r-45"><Photo image={images[c.image]} sizes="(min-width: 1024px) 400px, 300px" /></div>
      <figcaption className="cap">{c.caption}</figcaption>
    </figure>
  ));
  return (
    <section className="sec t-cream city">
      <div className="wrap grid">
        <div className="city-head reveal">
          <Label>{city.eyebrow}</Label>
          <h2>{city.title}</h2>
        </div>
        <p className="city-text body reveal">{city.text}</p>
      </div>
      <div className="city-strip reveal">
        <div className="city-track">{row(0)}{row(1)}</div>
      </div>
    </section>
  );
}

// 11a · C — Şubeler: üç kart, her biri 4 kolon
function Branches() {
  return (
    <section id="subeler" className="sec t-cream branches">
      <div className="wrap grid">
        <div className="branches-head reveal">
          <Label>Şubeler</Label>
          <h2>Seni bekliyoruz.</h2>
        </div>
        {branches.map((b, i) => (
          <a key={b.name} className="card reveal" style={{ "--i": i }} href={`https://www.google.com/maps/search/${encodeURIComponent(b.address)}`} target="_blank" rel="noreferrer">
            <h3>{b.name}</h3>
            <p>{b.address}</p>
            <p className="muted">{b.hours}</p>
            <span className="link">Yol tarifi <Arrow /></span>
          </a>
        ))}
      </div>
    </section>
  );
}

// 11b · K — Kurumsal: solda başlık ve buton (5 kolon), sağda hizmet listesi (6 kolon)
function Services() {
  return (
    <section id="kurumsal" className="sec t-green services">
      <div className="wrap grid">
        <div className="services-copy reveal">
          <Label>{services.eyebrow}</Label>
          <h2>{services.title}</h2>
          <p className="body">{services.text}</p>
          <a className="btn" href={`mailto:${contact.email}?subject=Kurumsal%20teklif`}>Teklif iste<Arrow /></a>
        </div>
        <ul className="services-list">
          {services.items.map((s, i) => (
            <li key={s.title} className="reveal" style={{ "--i": i }}><h3>{s.title}</h3><p>{s.text}</p></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// 11c · S — Franchise: solda yazı ve rakamlar (7 kolon), sağda dükkân cephesi (4 kolon), üst kenarlar hizalı
function Franchise() {
  return (
    <section id="franchise" className="sec t-sand franchise">
      <div className="wrap grid">
        <div className="franchise-copy reveal">
          <Label>{franchise.eyebrow}</Label>
          <h2>{franchise.title}</h2>
          <p className="body">{franchise.text}</p>
          <a className="btn" href={`mailto:${contact.email}?subject=Franchise%20ba%C5%9Fvurusu`}>Başvuru yap<Arrow /></a>
          <dl className="points">
            {franchise.points.map((p) => <div key={p.label}><dt>{p.value}</dt><dd>{p.label}</dd></div>)}
          </dl>
        </div>
        <Fig className="franchise-art reveal" image={images.storefront} ratio="34" pos="50% 40%" sizes="(min-width: 1024px) 30vw, 100vw" caption={franchise.caption} />
      </div>
    </section>
  );
}

// 12 · K — Alt bilgi
function Footer() {
  return (
    <footer id="iletisim" className="t-green ft">
      <div className="wrap grid ft-in">
        <div className="ft-brand">
          <a className="logo" href="#top">Bowl Bloom</a>
          <p className="muted">Her gün taze, tam senin tarzında.</p>
        </div>
        <div className="ft-col ft-contact"><h4 className="label">İletişim</h4><a href={`mailto:${contact.email}`}>{contact.email}</a><a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}>{contact.phone}</a></div>
        <div className="ft-col"><h4 className="label">Takip et</h4><a href="https://instagram.com/bowlbloom" target="_blank" rel="noreferrer">Instagram {contact.instagram}</a></div>
        <div className="ft-col"><h4 className="label">Keşfet</h4><a href="/menu">Menü</a><a href="#subeler">Şubeler</a><a href="#franchise">Franchise</a></div>
      </div>
      <div className="wrap ft-bottom">
        <span>© {new Date().getFullYear()} Bowl Bloom</span>
        <a href="#top">Başa dön <Arrow dir="up" /></a>
      </div>
    </footer>
  );
}

export default function App() {
  useReveal();
  useProgress();
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Brand />
        <Kitchen />
        <Steps />
        <Moment image={images.wrapPacking} caption={moments.packing} pos="30% 50%" next="cream" />
        <Favorites />
        <Signature />
        <Wraps />
        <City />
        <Moment image={images.catering} caption={moments.catering} pos="50% 55%" next="cream" />
        <Branches />
        <Services />
        <Franchise />
      </main>
      <Footer />
    </>
  );
}
