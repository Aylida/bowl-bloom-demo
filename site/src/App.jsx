import { Fragment, useEffect, useRef, useState } from "react";
import { branches, contact, drinks, franchise, gallery, hero, images, kitchen, nav, services, signature, steps, story, ticker } from "./content";
import { useParallax, useReveal } from "./motion";

// Telefon için küçük, geniş ekran için büyük görsel. pos: kırpılırken odaklanılacak yer.
// parallax: fotoğraf çerçevesi içinde kaydırmayla hafifçe kayar (çerçeve taşanı gizler).
function Photo({ image, className = "", sizes = "100vw", eager = false, pos, parallax }) {
  return (
    <img
      className={className}
      src={image.src}
      srcSet={`${image.sm} 800w, ${image.src} 1600w`}
      sizes={sizes}
      alt={image.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      style={pos ? { objectPosition: pos } : undefined}
      data-parallax={parallax}
    />
  );
}

function Arrow({ dir = "right" }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style={dir === "left" ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Butonların sağında küçük ok; üzerine gelince ileri kayar.
const BtnArrow = () => <span className="btn-arr" aria-hidden="true"><Arrow /></span>;

// Başlığı kelimelere böler; giriş animasyonunda kelimeler sırayla yükselir.
function Words({ text }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="w"><span style={{ "--i": i }}>{w}</span></span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

// Üst şerit: logo + hızlı gidiş sekmeleri. Ekrandaki bölümün sekmesi işaretlenir;
// aşağı kaydırırken gizlenir, yukarı kaydırınca geri gelir.
function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 400 && y > last + 4 ? true : y < last - 4 ? false : (h) => h);
      last = y;
      if (y < window.innerHeight * 0.5) setActive(""); // girişteyken hiçbir sekme işaretli değil
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    nav.forEach((n) => { const el = n.href.startsWith("#") && document.querySelector(n.href); if (el) io.observe(el); });
    return () => { window.removeEventListener("scroll", on); io.disconnect(); };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header className={`hd${scrolled || open ? " is-solid" : ""}${hidden && !open ? " is-hidden" : ""}`}>
      <div className="wrap hd-in">
        <a className="logo" href="#top" onClick={() => setOpen(false)}>Bowl Bloom</a>
        <nav className={`hd-nav${open ? " is-open" : ""}`} aria-label="Hızlı gidiş">
          {nav.map((n, i) => (
            <a key={n.href} href={n.href} style={{ "--i": i }} aria-current={active === n.href ? "true" : undefined} onClick={() => setOpen(false)}>{n.label}</a>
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

// Galeri: sağ/sol oklarla bir kare kaydırılır; uçlarda ilgili ok pasifleşir.
// Parmakla kaydırma ve klavyede ←/→ da çalışır.
function Gallery() {
  const track = useRef(null);
  const [state, setState] = useState({ index: 0, start: true, end: false });
  // Kareler farklı genişlikte: konumlar her karenin kendi başlangıcına göre hesaplanır.
  const starts = () => [...track.current.children].map((f) => f.offsetLeft - track.current.firstElementChild.offsetLeft);
  const update = () => {
    const el = track.current;
    if (!el) return;
    const list = starts();
    let index = 0;
    list.forEach((x, i) => { if (Math.abs(x - el.scrollLeft) < Math.abs(list[index] - el.scrollLeft)) index = i; });
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setState({ index: end ? list.length - 1 : index, start: el.scrollLeft <= 4, end });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const go = (dir) => {
    const el = track.current;
    const list = starts();
    const target = dir > 0 ? list.find((x) => x > el.scrollLeft + 4) : [...list].reverse().find((x) => x < el.scrollLeft - 4);
    el.scrollTo({ left: target ?? (dir > 0 ? el.scrollWidth : 0), behavior: "smooth" });
  };
  const onKey = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };
  return (
    <section className="gallery">
      <div className="wrap gallery-head">
        <div className="reveal">
          <p className="eyebrow">{gallery.eyebrow}</p>
          <h2>{gallery.title}</h2>
          <p className="gallery-text">{gallery.text}</p>
        </div>
        <div className="gallery-nav reveal">
          <span className="gallery-count" aria-live="polite">
            {String(state.index + 1).padStart(2, "0")} <i>/</i> {String(gallery.items.length).padStart(2, "0")}
          </span>
          <button type="button" className="arrow-btn" onClick={() => go(-1)} disabled={state.start} aria-label="Önceki fotoğraf"><Arrow dir="left" /></button>
          <button type="button" className="arrow-btn" onClick={() => go(1)} disabled={state.end} aria-label="Sonraki fotoğraf"><Arrow /></button>
        </div>
      </div>
      <div className="gallery-track" ref={track} onScroll={update} onKeyDown={onKey} tabIndex={0} aria-label="Mutfaktan fotoğraflar, oklarla gezinebilirsin">
        {gallery.items.map((g, i) => (
          <figure key={g.caption} className="reveal" style={{ "--i": Math.min(i, 3) }}>
            <div className="gallery-frame"><Photo image={images[g.image]} pos={g.pos} sizes="(min-width: 900px) 34vw, 80vw" /></div>
            <figcaption><span>{String(i + 1).padStart(2, "0")}</span>{g.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="wrap gallery-bar" aria-hidden="true"><span style={{ "--w": `${((state.index + 1) / gallery.items.length) * 100}%` }} /></div>
    </section>
  );
}

// Mutfak ile katmanlar arasında sonsuz akan malzeme şeridi (üzerine gelince durur).
function Ticker() {
  const row = ticker.map((t) => <span key={t}>{t}<i aria-hidden="true">✳</i></span>);
  return (
    <div className="ticker" aria-label={`Malzemelerimizden: ${ticker.join(", ")}`}>
      <div className="ticker-track" aria-hidden="true">{row}{row}</div>
    </div>
  );
}

export default function App() {
  useReveal();
  useParallax();
  return (
    <>
      <Header />
      <main id="top">
        {/* GİRİŞ */}
        <section className="hero">
          <div className="hero-bg"><Photo image={images.counter} eager parallax="-0.25" /></div>
          <div className="wrap hero-in">
            <p className="eyebrow light hero-fade" style={{ "--d": "0ms" }}>{hero.eyebrow}</p>
            <h1><Words text={hero.title} /></h1>
            <p className="hero-text hero-fade" style={{ "--d": "700ms" }}>{hero.text}</p>
            <div className="actions hero-fade" style={{ "--d": "850ms" }}>
              <a className="btn light" href="/menu">Menüyü incele<BtnArrow /></a>
              <a className="btn ghost-light" href="#subeler">Şubeni bul</a>
            </div>
          </div>
          <a className="hero-down" href="#hakkimizda" aria-label="Hakkımızda bölümüne in"><Arrow /></a>
        </section>

        {/* HAKKIMIZDA */}
        <section id="hakkimizda" className="story">
          <div className="wrap">
            <p className="eyebrow reveal">{story.eyebrow}</p>
            <p className="lead reveal">{story.lead}</p>
            <figure className="story-art reveal fx-zoom"><Photo image={images.wrapPacking} parallax="0.05" sizes="(min-width: 1320px) 1192px, 100vw" /></figure>
          </div>
        </section>

        {/* MUTFAK */}
        <section className="kitchen">
          <div className="wrap kitchen-in">
            <figure className="kitchen-main reveal fx-fade"><Photo image={images.drizzle} parallax="0.05" sizes="(min-width: 900px) 45vw, 100vw" /></figure>
            <div className="kitchen-inset" data-parallax="-0.12">
              <figure className="reveal fx-right" style={{ "--i": 3 }}><Photo image={images.prep} pos="62% center" sizes="(min-width: 900px) 25vw, 60vw" /></figure>
            </div>
            <div className="kitchen-text reveal">
              <p className="eyebrow">{kitchen.eyebrow}</p>
              <h2>{kitchen.title}</h2>
              {kitchen.paragraphs.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
        </section>

        <Ticker />

        {/* BOWL'UN KATMANLARI */}
        <section className="steps">
          <Photo image={images.bar} className="steps-bg" parallax="0.1" />
          <div className="wrap steps-in">
            <div className="steps-head reveal fx-fade">
              <p className="eyebrow light">{steps.eyebrow}</p>
              <h2>{steps.title}</h2>
            </div>
            <ol className="steps-list">
              {steps.items.map((s, i) => (
                <li key={s.n} className="reveal fx-line" style={{ "--i": i }}><span className="steps-n">{s.n}</span><h3>{s.title}</h3><p>{s.text}</p></li>
              ))}
            </ol>
          </div>
        </section>

        {/* İMZA BOWL */}
        <section className="signature">
          <div className="signature-art reveal fx-zoom"><Photo image={images.signature} parallax="0.05" sizes="(min-width: 900px) 60vw, 100vw" /></div>
          <div className="signature-text reveal fx-right" style={{ "--i": 2 }}>
            <p className="eyebrow">{signature.eyebrow}</p>
            <h2>{signature.title}</h2>
            <p>{signature.text}</p>
            <span className="signature-note">{signature.note}</span>
          </div>
        </section>

        <Gallery />

        {/* İÇECEKLER */}
        <section className="drinks">
          <div className="wrap drinks-in">
            <figure className="drinks-tall reveal fx-left"><Photo image={images.tea} parallax="0.05" sizes="(min-width: 900px) 30vw, 50vw" /></figure>
            <div className="drinks-text reveal fx-fade">
              <p className="eyebrow">{drinks.eyebrow}</p>
              <h2>{drinks.title}</h2>
              <p>{drinks.text}</p>
            </div>
            <figure className="drinks-wide reveal fx-right" style={{ "--i": 2 }}><Photo image={images.drinks} sizes="(min-width: 900px) 45vw, 100vw" /></figure>
          </div>
        </section>

        {/* ŞUBELER */}
        <section id="subeler" className="branches">
          <div className="wrap">
            <p className="eyebrow reveal">Şubeler</p>
            <h2 className="reveal">Seni bekliyoruz.</h2>
            <ul className="branch-list">
              {branches.map((b, i) => (
                <li key={b.name} className="reveal" style={{ "--i": i }}>
                  <a className="branch" href={`https://www.google.com/maps/search/${encodeURIComponent(b.address)}`} target="_blank" rel="noreferrer">
                    <span className="branch-n">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{b.name}</h3>
                    <p>{b.address}</p>
                    <p className="muted">{b.hours}</p>
                    <span className="link">Yol tarifi <Arrow /></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* KURUMSAL */}
        <section id="kurumsal" className="services">
          <div className="wrap services-in">
            <figure className="services-art reveal fx-fade"><Photo image={images.bags} parallax="0.05" sizes="(min-width: 900px) 40vw, 100vw" /></figure>
            <div className="services-text">
              <p className="eyebrow light reveal">{services.eyebrow}</p>
              <h2 className="reveal">{services.title}</h2>
              <ul>
                {services.items.map((s, i) => <li key={s.title} className="reveal fx-left" style={{ "--i": i }}><h3>{s.title}</h3><p>{s.text}</p></li>)}
              </ul>
              <a className="btn light reveal" href={`mailto:${contact.email}?subject=Kurumsal%20teklif`}>Teklif iste<BtnArrow /></a>
            </div>
          </div>
        </section>

        {/* FRANCHISE */}
        <section id="franchise" className="franchise">
          <div className="wrap franchise-in">
            <div className="franchise-text reveal">
              <p className="eyebrow">{franchise.eyebrow}</p>
              <h2>{franchise.title}</h2>
              <p>{franchise.text}</p>
              <a className="btn" href={`mailto:${contact.email}?subject=Franchise%20ba%C5%9Fvurusu`}>Başvuru yap<BtnArrow /></a>
            </div>
            <figure className="franchise-art reveal fx-zoom"><Photo image={images.line} parallax="0.05" sizes="(min-width: 900px) 55vw, 100vw" /></figure>
            <dl className="franchise-points">
              {franchise.points.map((p, i) => <div key={p.label} className="reveal fx-fade" style={{ "--i": i + 1 }}><dt>{p.value}</dt><dd>{p.label}</dd></div>)}
            </dl>
          </div>
        </section>
      </main>

      <footer id="iletisim" className="ft">
        <div className="wrap ft-in">
          <div>
            <a className="logo" href="#top">Bowl Bloom</a>
            <p className="ft-tag">Her gün taze, tam senin tarzında.</p>
          </div>
          <div className="ft-cols">
            <div><h4>İletişim</h4><a href={`mailto:${contact.email}`}>{contact.email}</a><a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}>{contact.phone}</a></div>
            <div><h4>Takip et</h4><a href="https://instagram.com/bowlbloom" target="_blank" rel="noreferrer">Instagram {contact.instagram}</a></div>
            <div><h4>Keşfet</h4><a href="/menu">Menü</a><a href="#subeler">Şubeler</a><a href="#franchise">Franchise</a></div>
          </div>
        </div>
        <div className="wrap ft-bottom">
          <span>© {new Date().getFullYear()} Bowl Bloom · Örnek site</span>
          <a className="ft-top" href="#top">Başa dön <Arrow /></a>
        </div>
      </footer>
    </>
  );
}
