import { useEffect, useRef, useState } from "react";
import "./menu-ui.css";
import { applyInventoryToMenu, useInventory } from "../inventory/store";

// Ortak QR menü arayüzü. Her işletme için aynı; içerik ve renkler src/business.js'den gelir.
// embedded: sayfa başka bir başlığın altında gösteriliyorsa (sekmeli görünüm) işletme başlığını gizler.

const fmt = (n) => n.toLocaleString("tr-TR");

export default function MenuPage({ business, menu: sourceMenu, embedded = false, active = true }) {
  const { products } = useInventory();
  const menu = applyInventoryToMenu(sourceMenu, products);
  const sections = menu.flatMap((g) => g.sections.map((s) => ({ ...s, group: g.id })));
  const [current, setCurrent] = useState(sections[0]?.id);
  const lock = useRef(0);
  const navRef = useRef(null);

  // Hangi kategorideyiz? (yapışkan çubuğun hemen altındaki bölüm)
  useEffect(() => {
    if (!active) return;
    const onScroll = () => {
      if (Date.now() < lock.current) return;
      const line = (navRef.current?.getBoundingClientRect().bottom || 0) + 24;
      let cur = sections[0].id;
      for (const s of sections) {
        const el = document.getElementById(`mu-${s.id}`);
        if (el && el.getBoundingClientRect().top <= line) cur = s.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        cur = sections[sections.length - 1].id;
      }
      setCurrent(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // Seçili kategori çubukta görünür kalsın
  useEffect(() => {
    const bar = navRef.current?.querySelector(".mu-nav-scroll");
    const link = bar?.querySelector(`[data-id="${current}"]`);
    if (!bar || !link) return;
    bar.scrollTo({ left: link.offsetLeft - 16, behavior: "smooth" });
  }, [current]);

  const jump = (id) => {
    const el = document.getElementById(`mu-${id}`);
    if (!el) return;
    lock.current = Date.now() + 900;
    setCurrent(id);
    const top = el.getBoundingClientRect().top + window.scrollY - (navRef.current?.getBoundingClientRect().bottom || 0) + 1;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const t = business.theme;
  const vars = {
    "--mu-brand": t.brand, "--mu-on-brand": t.onBrand, "--mu-accent": t.accent, "--mu-paper": t.paper,
    "--mu-surface": t.surface, "--mu-ink": t.ink, "--mu-muted": t.muted, "--mu-rule": t.rule, "--mu-soft": t.soft,
  };
  const info = Object.entries(business.info || {}).filter(([, v]) => v);

  return (
    <div className="mu" style={vars}>
      {!embedded && (
        <header className="mu-head">
          <h1 className="mu-name"><a href="/" aria-label={`${business.name} ana sayfa`}>{business.name}</a></h1>
          {business.tagline && <p className="mu-tagline">{business.tagline}</p>}
          {info.length > 0 && (
            <ul className="mu-info">
              {info.map(([k, v]) => (
                <li key={k}>
                  <span>{INFO_LABEL[k] || k}</span> {v}
                </li>
              ))}
            </ul>
          )}
        </header>
      )}

      <nav className="mu-nav" ref={navRef} aria-label="Kategoriler">
        <div className="mu-nav-scroll">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              data-id={s.id}
              className={s.id === current ? "on" : undefined}
              aria-current={s.id === current ? "true" : undefined}
              onClick={() => jump(s.id)}
            >
              {s.title}
            </button>
          ))}
        </div>
      </nav>

      <main className="mu-body">
        {menu.map((g) => (
          <div className="mu-group" key={g.id}>
            {menu.length > 1 && <h2 className="mu-group-title">{g.title}</h2>}
            {g.intro && (
              <div className="mu-intro">
                <p className="mu-formula">
                  {g.intro.formula.map((f, i) => (
                    <span key={f.label}>
                      {i > 0 && <i>+</i>}
                      <b>{f.n}</b> {f.label}
                    </span>
                  ))}
                </p>
                <p>{g.intro.text}</p>
              </div>
            )}
            {g.sections.map((s) => (
              <Section key={s.id} section={s} />
            ))}
          </div>
        ))}
      </main>

      <footer className="mu-foot">
        {business.priceValidDate && (
          <p>
            Fiyat geçerlilik tarihi: <b>{business.priceValidDate}</b>
          </p>
        )}
        <p className="mu-foot-name">{business.name}</p>
      </footer>
    </div>
  );
}

const INFO_LABEL = { hours: "Saatler", phone: "Telefon", address: "Adres", instagram: "Instagram", wifi: "Wi-Fi" };

function Section({ section }) {
  return (
    <section className="mu-sec" id={`mu-${section.id}`}>
      <div className="mu-sec-head">
        <h3>{section.title}</h3>
        {section.note && <span>{section.note}</span>}
      </div>
      <ul className="mu-items">
        {section.items.map((it, i) => (
          <Item key={`${it.name}-${i}`} item={it} subhead={it.sub && it.sub !== section.items[i - 1]?.sub ? it.sub : null} />
        ))}
      </ul>
    </section>
  );
}

function Item({ item, subhead }) {
  return (
    <>
      {subhead && <li className="mu-subhead">{subhead}</li>}
      <li className={`mu-item${item.thumb ? " mu-item-with-thumb" : ""}`}>
        {item.thumb && <img className="mu-item-thumb" src={item.thumb} alt="" width="64" height="50" loading="lazy" />}
        <div className="mu-line">
          <span className="mu-item-name">
            {item.name}
            {item.soldOut && <em className="mu-new">Tükendi</em>}
            {item.tags?.includes("new") && <em className="mu-new">Yeni</em>}
          </span>
          {item.price != null && (
            <>
              <span className="mu-dots" aria-hidden="true" />
              <span className="mu-price">
                {item.label && <small>{item.label}</small>}
                {fmt(item.price)}
              </span>
            </>
          )}
        </div>
        {(item.desc || item.tags?.includes("vegan")) && (
          <p className="mu-desc">
            {item.tags?.includes("vegan") && <span className={`mu-veg${item.desc ? " with-desc" : ""}`}>Vegan</span>}
            {item.desc}
          </p>
        )}
      </li>
    </>
  );
}
