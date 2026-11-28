import { useEffect, useRef, useState } from "react";
import "./menu-ui.css";
import { appHref } from "../lib/base";

// Ortak QR menü arayüzü. Her işletme için aynı; içerik ve renkler src/business.js'den gelir.
// embedded: sayfa başka bir başlığın altında gösteriliyorsa (sekmeli görünüm) işletme başlığını gizler.

const fmt = (n) => n.toLocaleString("tr-TR");

export default function MenuPage({ business, menu, embedded = false, active = true, homeHref = appHref("/") }) {
  // Gruplar (Bowl / İçecekler) ayrı gösterilir; adres ?grup=icecek ile doğrudan bir gruba açılabilir.
  const [groupId, setGroupId] = useState(() => {
    const q = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("grup") : null;
    return menu.some((g) => g.id === q) ? q : menu[0]?.id;
  });
  const group = menu.find((g) => g.id === groupId) || menu[0];
  const groupIndex = menu.indexOf(group);
  const nextGroup = menu[groupIndex + 1] || null;
  const sections = group.sections;
  const [current, setCurrent] = useState(sections[0]?.id);
  const lock = useRef(0);
  const navRef = useRef(null);
  const barRef = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  // Bilgisayarda oklar: çubuğun başında/sonunda olup olmadığımıza göre gösterilir.
  const updateEdges = () => {
    const bar = barRef.current;
    if (!bar) return;
    const left = bar.scrollLeft > 4;
    const right = bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4;
    setEdges((e) => (e.left === left && e.right === right ? e : { left, right }));
  };
  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, []);
  const nudge = (dir) => {
    const bar = barRef.current;
    if (bar) bar.scrollBy({ left: dir * bar.clientWidth * 0.6, behavior: "smooth" });
  };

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
  }, [active, groupId]);

  // Grup değişince kategori çubuğu başa döner, oklar yeniden hesaplanır.
  useEffect(() => {
    if (barRef.current) barRef.current.scrollLeft = 0;
    updateEdges();
  }, [groupId]);

  const switchGroup = (id) => {
    if (id === groupId) return;
    setGroupId(id);
    setCurrent(menu.find((g) => g.id === id)?.sections[0]?.id);
    lock.current = Date.now() + 600;
    const url = new URL(window.location.href);
    if (id === menu[0].id) url.searchParams.delete("grup");
    else url.searchParams.set("grup", id);
    window.history.replaceState(window.history.state, "", url);
    // Menünün başına dön (başlık görünmeden, çubuk yapışık kalacak şekilde).
    const nav = navRef.current;
    const navTop = nav ? nav.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(nav).top) || 0) : 0;
    if (window.scrollY > navTop) window.scrollTo({ top: navTop });
  };

  // Seçili kategori çubukta görünür kalsın
  useEffect(() => {
    const bar = barRef.current;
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
          <h1 className="mu-name"><a href={homeHref} aria-label={`${business.name} ana sayfa`}>{business.name}</a></h1>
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
        {menu.length > 1 && (
          <div className="mu-groups" role="tablist" aria-label="Menü">
            {menu.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={g.id === group.id}
                className={g.id === group.id ? "on" : undefined}
                onClick={() => switchGroup(g.id)}
              >
                {g.title}
              </button>
            ))}
          </div>
        )}
        <div className="mu-nav-inner">
        <button
          type="button"
          className={`mu-nav-arrow is-left${edges.left ? "" : " is-off"}`}
          aria-label="Önceki kategoriler"
          tabIndex={edges.left ? 0 : -1}
          onClick={() => nudge(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="mu-nav-scroll" ref={barRef} onScroll={updateEdges}>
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
        <button
          type="button"
          className={`mu-nav-arrow is-right${edges.right ? "" : " is-off"}`}
          aria-label="Sonraki kategoriler"
          tabIndex={edges.right ? 0 : -1}
          onClick={() => nudge(1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
        </div>
      </nav>

      <main className="mu-body">
        {[group].map((g) => (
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
            {nextGroup && (
              <button type="button" className="mu-next-group" onClick={() => switchGroup(nextGroup.id)}>
                <span>Sırada</span>
                {nextGroup.title}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            )}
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
