import { useCallback, useEffect, useRef, useState } from "react";
import PhotoBowl from "./bowl/PhotoBowl";
import { drinkGroups, allDrinks, findIn } from "../data/menu";
import { bowlBases, bowlMezes, bowlProteins, bowlToppings, bowlGarnishes, bowlSauces } from "../data/bowlIngredients";
import { available, useInventory } from "../inventory/store";
import { fmt, sum } from "../lib/format";

// Malzemeler Hilal Polat'ın bowl-bloom projesinden (data/bowlIngredients.js).
const BASE_STEPS = [
  { key: "base", short: "Taban", title: "Tabanını seç", hint: "1 seçim · bowl fiyatını belirler", mode: "single", items: bowlBases, priceStyle: "plain" },
  { key: "mezes", short: "Meze", title: "Mezeni seç", hint: "3 seçim · fiyata dahil", mode: "multi", items: bowlMezes, min: 3, max: 3, priceStyle: "included" },
  { key: "protein", short: "Protein", title: "Proteinini seç", hint: "1 seçim · fiyata eklenir", mode: "single", items: bowlProteins, priceStyle: "plus" },
  { key: "extras", short: "Extra", title: "Extra ekle", hint: "İsteğe bağlı · en fazla 5 · fiyata eklenir", mode: "multi", items: bowlToppings, max: 5, priceStyle: "plus" },
  { key: "garnish", short: "Garnitür", title: "Garnitür ekle", hint: "İsteğe bağlı · ücretsiz", mode: "multi", items: bowlGarnishes, priceStyle: "none" },
  { key: "sauces", short: "Sos", title: "Sosla tatlandır", hint: "İsteğe bağlı · en fazla 2 · ücretsiz", mode: "multi", items: bowlSauces, max: 2, priceStyle: "none" },
  { key: "drinks", short: "İçecek", title: "İçecek ekle", hint: "İsteğe bağlı · birden fazla seçebilirsin", mode: "multi", groups: drinkGroups, priceStyle: "plus" },
];
const SUMMARY = BASE_STEPS.length;
const EMPTY = { base: null, mezes: [], protein: null, extras: [], garnish: [], sauces: [], drinks: [] };

const isDone = (step, sel) => {
  if (step.mode === "single") return sel[step.key] != null;
  if (step.min) return sel[step.key].length >= step.min;
  return true;
};

export default function Builder() {
  const { products } = useInventory();
  const byCategory = key => products.filter(item => item.category === key);
  const bowlBases = byCategory("base"), bowlMezes = byCategory("mezes"), bowlProteins = byCategory("protein"), bowlToppings = byCategory("extras"), bowlGarnishes = byCategory("garnish"), bowlSauces = byCategory("sauces");
  const allDrinks = byCategory("drinks");
  const currentGroups = drinkGroups.map(group => ({ ...group, items: group.items.map(item => allDrinks.find(drink => drink.id === item.id)).filter(Boolean) }));
  const addedDrinks = allDrinks.filter(item => item.id.startsWith("custom-"));
  if (addedDrinks.length) currentGroups.push({ id: "custom-drinks", title: "Diğer İçecekler", items: addedDrinks });
  const STEPS = [
    { ...BASE_STEPS[0], items: bowlBases }, { ...BASE_STEPS[1], items: bowlMezes },
    { ...BASE_STEPS[2], items: bowlProteins }, { ...BASE_STEPS[3], items: bowlToppings },
    { ...BASE_STEPS[4], items: bowlGarnishes }, { ...BASE_STEPS[5], items: bowlSauces },
    { ...BASE_STEPS[6], groups: currentGroups },
  ];
  const [sel, setSel] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [order, setOrder] = useState(null);
  const [dropReady, setDropReady] = useState(false);
  const bowlRef = useRef(null);
  const ghostRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    const usable = new Set(products.filter(available).map(item => item.id));
    setSel(previous => {
      const next = Object.fromEntries(Object.entries(previous).map(([key, value]) => [key, Array.isArray(value) ? value.filter(id => usable.has(id)) : usable.has(value) ? value : null]));
      return JSON.stringify(next) === JSON.stringify(previous) ? previous : next;
    });
    setOrder(null);
  }, [products]);

  const resolved = {
    base: findIn(bowlBases, sel.base),
    mezes: sel.mezes.map((id) => findIn(bowlMezes, id)),
    protein: findIn(bowlProteins, sel.protein),
    extras: sel.extras.map((id) => findIn(bowlToppings, id)),
    garnish: sel.garnish.map((id) => findIn(bowlGarnishes, id)),
    sauces: sel.sauces.map((id) => findIn(bowlSauces, id)),
    drinks: sel.drinks.map((id) => findIn(allDrinks, id)),
  };
  const bowlPrice = (resolved.base?.price || 0) + (resolved.protein?.price || 0) + sum(resolved.extras);
  const total = bowlPrice + sum(resolved.drinks);

  const canReach = (i) => STEPS.slice(0, i).every((s) => isDone(s, sel));
  const current = STEPS[step];

  const go = (i) => {
    setStep(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggle = (s, id) => {
    if (!available(products.find(item => item.id === id))) return;
    setSel((prev) => {
      if (s.mode === "single") return { ...prev, [s.key]: id };
      const list = prev[s.key];
      if (list.includes(id)) return { ...prev, [s.key]: list.filter((x) => x !== id) };
      if (s.max && list.length >= s.max) return prev;
      return { ...prev, [s.key]: [...list, id] };
    });
  };

  /* Sürükle-bırak (Hilal'in BowlBuilder'ındaki gibi): dokunma seçer,
     sürükleyip kaseye bırakmak da ekler. */
  const insideBowl = (x, y) => {
    const rect = bowlRef.current?.getBoundingClientRect();
    if (!rect) return false;
    const dx = x - (rect.left + rect.width / 2);
    const dy = y - (rect.top + rect.height / 2);
    const r = rect.width / 2;
    return dx * dx + dy * dy <= r * r;
  };

  // Telefonda: kısa basılı tutunca malzeme "kalkar", sonra kaseye sürüklenir.
  // Basılı tutmadan kaydırmak sayfayı kaydırır. Farede: tutup çekmek yeterli.
  const LONG_PRESS_MS = 170;

  const endDrag = useCallback(() => {
    const d = dragRef.current;
    if (d) {
      clearTimeout(d.timer);
      d.el?.classList.remove("is-lifted");
    }
    dragRef.current = null;
    document.body.classList.remove("is-dragging");
    if (ghostRef.current) ghostRef.current.style.display = "none";
    setDropReady(false);
  }, []);

  // Sürüklerken sayfa kaymasın (dokunmatik ekran).
  useEffect(() => {
    const block = (e) => {
      if (dragRef.current?.mode === "drag" && e.cancelable) e.preventDefault();
    };
    document.addEventListener("touchmove", block, { passive: false });
    return () => document.removeEventListener("touchmove", block);
  }, []);

  const placeGhost = (x, y) => {
    if (ghostRef.current) ghostRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  };

  const startDrag = (d) => {
    d.mode = "drag";
    d.el?.classList.add("is-lifted");
    document.body.classList.add("is-dragging");
    navigator.vibrate?.(12);
    const g = ghostRef.current;
    if (!g) return;
    const img = g.querySelector("img");
    const src = d.item.photo?.pan || d.item.thumb;
    img.style.display = src ? "block" : "none";
    if (src) img.src = src;
    const sw = g.querySelector(".ghost-swatch");
    sw.style.display = src ? "none" : "block";
    sw.style.background = d.item.swatch
      ? `radial-gradient(circle at 35% 30%, ${d.item.swatch[0]} 0 45%, ${d.item.swatch[1]} 100%)`
      : "#ccc";
    placeGhost(d.lastX, d.lastY);
    g.style.display = "flex";
  };

  const bounceBowl = () => {
    const el = bowlRef.current;
    if (!el) return;
    el.classList.remove("is-bounce");
    void el.offsetWidth; // animasyonu yeniden başlat
    el.classList.add("is-bounce");
  };

  const drag = {
    down(e, s, item) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      endDrag();
      const d = {
        id: e.pointerId, s, item, el: e.currentTarget, touch: e.pointerType !== "mouse",
        x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, mode: "pending",
      };
      dragRef.current = d;
      if (d.touch) {
        d.timer = setTimeout(() => dragRef.current === d && d.mode === "pending" && startDrag(d), LONG_PRESS_MS);
      } else {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }
    },
    move(e) {
      const d = dragRef.current;
      if (!d || d.id !== e.pointerId) return;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      if (d.mode === "pending") {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
        if (d.touch) {
          // Basılı tutmadan kaydırdı: sayfa kaysın.
          clearTimeout(d.timer);
          d.mode = "scroll";
          return;
        }
        startDrag(d);
      }
      if (d.mode !== "drag") return;
      placeGhost(e.clientX, e.clientY);
      const over = insideBowl(e.clientX, e.clientY);
      if (over !== dropReady) setDropReady(over);
    },
    up(e) {
      const d = dragRef.current;
      if (!d || d.id !== e.pointerId) return;
      if (d.mode === "pending") toggle(d.s, d.item.id);
      else if (d.mode === "drag" && insideBowl(e.clientX, e.clientY)) {
        const list = sel[d.s.key];
        const on = d.s.mode === "single" ? list === d.item.id : list.includes(d.item.id);
        if (!on) toggle(d.s, d.item.id);
        bounceBowl();
        navigator.vibrate?.(18);
      }
      endDrag();
    },
    cancel: endDrag,
  };

  const reset = () => {
    setSel(EMPTY);
    setOrder(null);
    go(0);
  };

  let primaryLabel = "Devam et";
  let primaryDisabled = false;
  if (step < SUMMARY) {
    const done = isDone(current, sel);
    const picked = current.mode === "single" ? (sel[current.key] ? 1 : 0) : sel[current.key].length;
    if (!done) {
      primaryDisabled = true;
      primaryLabel = current.min ? `${picked}/${current.min} meze seçildi` : "Bir seçim yap";
    } else if (step === SUMMARY - 1) {
      primaryLabel = "Özeti gör";
    } else if (picked === 0) {
      primaryLabel = "Atla";
    }
  } else {
    primaryLabel = `Siparişi onayla · ${fmt(total)}`;
  }

  const onPrimary = () => {
    if (step < SUMMARY) return go(step + 1);
    if (!STEPS.every(s => isDone(s, sel))) { go(0); return; }
    setOrder({ code: Math.floor(100 + Math.random() * 900) });
  };

  return (
    <section className="builder">
      <div className="countertop" aria-hidden="true" />
      <div className="wrap b-layout">
        <aside className="preview">
          <div className="preview-inner">
            <div className="preview-art">
              <PhotoBowl ref={bowlRef} ready={dropReady} sel={resolved} label="Oluşturduğun bowl" />
              {resolved.drinks.length > 0 && <DrinkBadge count={resolved.drinks.length} />}
            </div>
            <div className="preview-meta">
              <div className="p-step">{step < SUMMARY ? `Adım ${step + 1}/${STEPS.length} · ${current.short}` : "Sipariş özeti"}</div>
              <div className="p-total" aria-live="polite">{fmt(total)}</div>
              <div className="p-break">
                {resolved.base ? resolved.base.name : "Taban seçilmedi"}
                {resolved.protein ? ` · ${resolved.protein.name}` : ""}
                {sel.mezes.length > 0 && ` · ${sel.mezes.length}/3 meze`}
              </div>
            </div>
          </div>
          <div className="progress" role="list">
            {STEPS.map((s, i) => (
              <button
                key={s.key}
                type="button"
                role="listitem"
                className={i === step ? "current" : isDone(s, sel) && canReach(i) && i < step ? "done" : ""}
                disabled={!canReach(i)}
                aria-label={`Adım ${i + 1}: ${s.short}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </aside>

        <div className="b-body">
          {step < SUMMARY ? (
            <StepView step={current} sel={sel} onToggle={(id) => toggle(current, id)} drag={drag} />
          ) : (
            <Summary resolved={resolved} bowlPrice={bowlPrice} total={total} onEdit={go} />
          )}
        </div>
      </div>

      <div className="actionbar">
        <div className="wrap actionbar-inner">
          {step > 0 && (
            <button type="button" className="btn ghost" onClick={() => go(step - 1)}>
              Geri
            </button>
          )}
          <button type="button" className="btn primary grow" disabled={primaryDisabled} onClick={onPrimary}>
            {primaryLabel}
          </button>
        </div>
      </div>

      <div ref={ghostRef} className="drag-ghost" aria-hidden="true">
        <img alt="" draggable={false} />
        <span className="ghost-swatch" />
      </div>

      {order && <OrderSheet order={order} resolved={resolved} total={total} onClose={() => setOrder(null)} onNew={reset} />}
    </section>
  );
}

function StepView({ step, sel, onToggle, drag }) {
  const chosen = sel[step.key];
  const isOn = (id) => (step.mode === "single" ? chosen === id : chosen.includes(id));
  const full = step.max && chosen.length >= step.max;

  const renderOpt = (item) => (
    <Option
      key={item.id}
      item={item}
      on={isOn(item.id)}
      disabled={!available(item) || (!isOn(item.id) && full)}
      mode={step.mode}
      priceStyle={step.priceStyle}
      onToggle={() => onToggle(item.id)}
      drag={step.groups ? null : {
        onPointerDown: (e) => drag.down(e, step, item),
        onPointerMove: drag.move,
        onPointerUp: drag.up,
        onPointerCancel: drag.cancel,
      }}
    />
  );

  return (
    <div className="step" key={step.key}>
      <div className="step-head">
        <h2>{step.title}</h2>
        <p>
          {step.hint}
          {step.max && <span className="count"> · {chosen.length}/{step.max}</span>}
        </p>
        {!step.groups && <p className="drag-hint">Dokunarak seç ya da basılı tutup kaseye sürükle.</p>}
      </div>
      {step.groups ? (
        step.groups.map((g) => (
          <div className="opt-group" key={g.id}>
            <h3>{g.title}</h3>
            <div className="opts">{g.items.map((it) => renderOpt({ ...it, name: g.prefix ? `${g.prefix} ${it.name}` : it.name, en: it.serving ? `${it.sub} · ${it.serving} · ${it.detail}` : it.detail }))}</div>
          </div>
        ))
      ) : (
        <div className="opts">{step.items.map(renderOpt)}</div>
      )}
    </div>
  );
}

function Option({ item, on, disabled, mode, priceStyle, onToggle, drag }) {
  const thumb = item.photo?.pan || item.thumb;
  const soldOut = !available(item);
  const sub = [item.en, item.note].filter(Boolean).join(" · ");
  let price = null;
  if (priceStyle === "plain") price = fmt(item.price);
  else if (priceStyle === "plus") price = `+${fmt(item.price)}`;
  else if (priceStyle === "included") price = "Dahil";

  if (soldOut) price = "Tükendi";

  return (
    <button
      type="button"
      className={`opt${on ? " on" : ""}${thumb ? " has-thumb" : ""}`}
      data-action={on ? (mode === "single" ? "Seçili" : "Çıkar") : mode === "single" ? "Seç" : "Ekle"}
      aria-pressed={on}
      disabled={disabled}
      draggable={false}
      {...(drag || {})}
      onContextMenu={drag ? (e) => e.preventDefault() : undefined}
      // Dokunma/fare seçimi pointer olaylarıyla yapılır; klavye (Enter/Boşluk) için onClick.
      onClick={drag ? (e) => e.detail === 0 && onToggle() : onToggle}
    >
      {thumb ? (
        <span className="opt-thumb">
          <img src={thumb} alt="" draggable={false} loading="lazy" style={item.photo?.filter ? { filter: item.photo.filter } : undefined} />
        </span>
      ) : item.swatch && (
        <span className="swatch" style={{ background: `radial-gradient(circle at 35% 30%, ${item.swatch[0]} 0 45%, ${item.swatch[1]} 100%)` }} />
      )}
      <span className="opt-text">
        <span className="opt-name">
          {item.name}
          {item.isNew && <span className="tag new">Yeni</span>}
        </span>
        {sub && <span className="opt-sub">{sub}</span>}
      </span>
      {price && <span className={`opt-price${priceStyle === "included" ? " muted" : ""}`}>{price}</span>}
      <span className={`opt-check${mode === "multi" ? " box" : ""}`} aria-hidden="true" />
    </button>
  );
}

// Fiş görünümü: bowl-builder projesindeki OrderReceipt'in kâğıt fişi.
function Summary({ resolved, bowlPrice, total, onEdit }) {
  const groups = [
    { label: "TABAN", step: 0, items: [resolved.base].filter(Boolean) },
    { label: "MEZE", step: 1, items: resolved.mezes, note: "dahil" },
    { label: "PROTEİN", step: 2, items: [resolved.protein].filter(Boolean) },
    { label: "EXTRA", step: 3, items: resolved.extras },
    { label: "GARNİTÜR", step: 4, items: resolved.garnish, note: "ücretsiz" },
    { label: "SOS", step: 5, items: resolved.sauces, note: "ücretsiz" },
  ];

  return (
    <div className="step">
      <div className="step-head">
        <h2>Bowl siparişin hazır!</h2>
        <p>Fişini kontrol et; bir satıra dokunup o adımı düzenleyebilirsin.</p>
      </div>

      <div className="summary-art">
        <PhotoBowl sel={resolved} label="Bowl'unun son hali" />
      </div>

      <div className="receipt-wrap">
        <article className="receipt" aria-label="Bowl fişin">
          <header className="receipt-head">
            <span className="receipt-mark" aria-hidden="true">✳</span>
            <h3>BOWL BLOOM</h3>
            <p>TAZE ESERİN</p>
          </header>

          <div className="receipt-divider" />

          <div className="receipt-items">
            {groups.map((g) =>
              g.items.length === 0 ? null : (
                <button type="button" className="receipt-group" key={g.label} onClick={() => onEdit(g.step)} aria-label={`${g.label} adımını düzenle`}>
                  <h4>{g.label}</h4>
                  {g.items.map((it) => (
                    <span className="receipt-item" key={it.id}>
                      <span>{it.label || it.name}</span>
                      <span>{g.note || fmt(it.price)}</span>
                    </span>
                  ))}
                </button>
              )
            )}
          </div>

          <div className="receipt-divider" />
          <div className="receipt-row">
            <span>BOWL</span>
            <span>{fmt(bowlPrice)}</span>
          </div>

          {resolved.drinks.length > 0 && (
            <>
              <div className="receipt-divider" />
              <button type="button" className="receipt-group" onClick={() => onEdit(6)} aria-label="İçecek adımını düzenle">
                <h4>İÇECEK</h4>
                {resolved.drinks.map((it) => (
                  <span className="receipt-item" key={it.id}>
                    <span>{it.label || it.name}</span>
                    <span>{fmt(it.price)}</span>
                  </span>
                ))}
              </button>
            </>
          )}

          <div className="receipt-divider" />
          <div className="receipt-total">
            <span>TOPLAM</span>
            <strong>{fmt(total)}</strong>
          </div>

          <footer className="receipt-foot">
            <svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true">
              <path d="M4 10.5l3.5 3.5L16 5.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Taze hazırlandı, sadece senin için.</span>
          </footer>
        </article>
      </div>
    </div>
  );
}

function OrderSheet({ order, resolved, total, onClose, onNew }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="order-title" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-art">
          <PhotoBowl sel={resolved} label="Siparişin" />
        </div>
        <p className="eyebrow">Sipariş no</p>
        <div className="code">#{order.code}</div>
        <h2 id="order-title">Bowl siparişin hazır!</h2>
        <p className="muted">
          {resolved.base?.name} · {resolved.protein?.name}
          {resolved.drinks.length > 0 && ` · ${resolved.drinks.length} içecek`}
          <br />
          Toplam <strong>{fmt(total)}</strong>
        </p>
        <p className="demo-note">Bu ekranı garsona gösterebilirsin. Örnek site olduğu için sipariş bir yere iletilmez.</p>
        <div className="sheet-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Kapat
          </button>
          <button type="button" className="btn primary grow" onClick={onNew}>
            Yeni bowl oluştur
          </button>
        </div>
      </div>
    </div>
  );
}

function DrinkBadge({ count }) {
  return (
    <span className="drink-badge" aria-label={`${count} içecek`}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M6 3h12l-1.6 17.2a2 2 0 0 1-2 1.8H9.6a2 2 0 0 1-2-1.8z" fill="#fff" fillOpacity=".25" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M7 9h10" stroke="currentColor" strokeWidth="1.8" />
      </svg>
      {count}
    </span>
  );
}
