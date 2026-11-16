import { useEffect, useRef, useState } from "react";
import PhotoBowl from "./bowl/PhotoBowl";
import SiteQr from "./SiteQr";
import { bases, mezes, proteins, extras, drinkGroups, findIn } from "../data/menu";
import { bowlBases, bowlMezes, bowlProteins, bowlToppings, bowlGarnishes, bowlSauces } from "../data/bowlIngredients";
import { fmt } from "../lib/format";

const SECTIONS = [
  { id: "m-baz", title: "Bazlar" },
  { id: "m-meze", title: "Mezeler" },
  { id: "m-protein", title: "Proteinler" },
  { id: "m-extra", title: "Extralar" },
  ...drinkGroups.map((g) => ({ id: `m-${g.id}`, title: g.title })),
];

const HERO_BOWL = {
  base: findIn(bowlBases, "quinoa"),
  mezes: ["greek-yogurt", "avocado-dressing"].map((id) => findIn(bowlMezes, id)),
  protein: findIn(bowlProteins, "salmon"),
  extras: ["avocado", "cherry-tomato", "baby-corn"].map((id) => findIn(bowlToppings, id)),
  garnish: [findIn(bowlGarnishes, "sesame-seeds")],
  sauces: [findIn(bowlSauces, "tahini")],
};

export default function Menu({ active, onBuild }) {
  const [current, setCurrent] = useState(SECTIONS[0].id);
  const lock = useRef(0);

  useEffect(() => {
    if (!active) return;
    const onScroll = () => {
      if (Date.now() < lock.current) return;
      const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sticky-h")) || 112;
      let cur = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top - offset - 12 <= 0) cur = s.id;
      }
      // Sayfanın en altına inildiyse son kategori seçili görünsün
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        const lastVisible = SECTIONS[SECTIONS.length - 1].id;
        cur = lastVisible;
      }
      setCurrent(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [active]);

  const jump = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    lock.current = Date.now() + 900;
    setCurrent(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="menu">
      <section className="wrap hero">
        <div className="hero-copy">
          <p className="eyebrow">QR Menü</p>
          <h1>
            Taze, renkli,
            <br />
            <em>senin</em> bowl'un.
          </h1>
        </div>
        <PhotoBowl sel={HERO_BOWL} className="hero-art" label="Örnek bir Bowl Bloom bowl'u" />
        <p className="hero-lead">
          Bazını seç, 3 meze ekle, proteinini belirle. Bowl fiyatını baz ve protein belirler; mezeler dahil.
        </p>
        <div className="hero-cta">
          <button type="button" className="btn accent" onClick={onBuild}>
            Bowl'unu oluştur
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <ol className="how" aria-label="Bowl nasıl oluşur">
            <li><b>1</b> Baz</li>
            <li><b>3</b> Meze</li>
            <li><b>1</b> Protein</li>
          </ol>
        </div>
      </section>

      <CategoryBar current={current} onPick={jump} />

      <div className="wrap menu-body">
        <Section id="m-baz" title="Bazlar" note="Fiyata 3 meze dahil">
          {bases.map((b) => (
            <Row key={b.id} name={b.name} sub={b.en} price={b.price} />
          ))}
        </Section>

        <Section id="m-meze" title="Mezeler" note="3 tane seç · fiyata dahil">
          {mezes.map((m) => (
            <Row key={m.id} name={m.name} sub={m.note} isNew={m.isNew} />
          ))}
        </Section>

        <Section id="m-protein" title="Proteinler" note="Baz fiyatına eklenir">
          {proteins.map((p) => (
            <Row key={p.id} name={p.name} sub={p.en} price={p.price} isNew={p.isNew} prep={p.prep} />
          ))}
        </Section>

        <Section id="m-extra" title="Extralar" note="İsteğe bağlı">
          {extras.map((e) => (
            <Row key={e.id} name={e.name} sub={e.en} price={e.price} />
          ))}
        </Section>

        <div className="drinks-head">
          <h2>İçecekler</h2>
        </div>

        {drinkGroups.map((g) => (
          <Section key={g.id} id={`m-${g.id}`} title={g.title} note={g.note} small>
            {g.items.map((it, i) => (
              <DrinkRow key={it.id} item={it} showSub={it.sub && it.sub !== g.items[i - 1]?.sub} />
            ))}
          </Section>
        ))}

        <SiteQr />
      </div>
    </div>
  );
}

function CategoryBar({ current, onPick }) {
  const ref = useRef(null);

  useEffect(() => {
    const bar = ref.current;
    const chip = bar?.querySelector(`[data-id="${current}"]`);
    if (!bar || !chip) return;
    bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.offsetWidth / 2, behavior: "smooth" });
  }, [current]);

  return (
    <nav className="catbar" aria-label="Menü kategorileri">
      <div className="catbar-scroll" ref={ref}>
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            data-id={s.id}
            className={`chip${s.id === current ? " on" : ""}`}
            aria-current={s.id === current ? "true" : undefined}
            onClick={() => onPick(s.id)}
          >
            {s.title}
          </button>
        ))}
      </div>
    </nav>
  );
}

function Section({ id, title, note, small, children }) {
  return (
    <section id={id} className={`msec${small ? " small" : ""}`}>
      <div className="msec-head">
        <h2>{title}</h2>
        {note && <span className="msec-note">{note}</span>}
      </div>
      <div className="list">{children}</div>
    </section>
  );
}

function Row({ name, sub, price, isNew, prep }) {
  return (
    <div className="row">
      <div className="row-main">
        <div className="row-name">
          {name}
          {isNew && <span className="tag new">Yeni</span>}
        </div>
        {(sub || prep) && (
          <div className="row-sub">
            {sub}
            {prep && <span className="tag prep">+{prep} dk hazırlık</span>}
          </div>
        )}
      </div>
      {price != null && <div className="row-price">{fmt(price)}</div>}
    </div>
  );
}

function DrinkRow({ item, showSub }) {
  return (
    <>
      {showSub && <div className="subhead">{item.sub}</div>}
      <div className="row">
        <div className="row-main">
          <div className="row-name">{item.name}</div>
          {item.detail && <div className="row-sub">{item.detail}</div>}
        </div>
        <div className="row-price">
          {item.serving && <span className="serving">{item.serving}</span>}
          {fmt(item.price)}
        </div>
      </div>
    </>
  );
}
