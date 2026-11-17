import { useCallback, useEffect, useRef, useState } from "react";
import PhotoBowl from "./bowl/PhotoBowl";
import { drinkGroups, allDrinks, findIn } from "../data/menu";
import { bowlBases, bowlMezes, bowlProteins, bowlToppings, bowlGarnishes, bowlSauces } from "../data/bowlIngredients";
import { fmt, sum } from "../lib/format";

// Malzemeler Hilal Polat'ın bowl-bloom projesinden (data/bowlIngredients.js).
const STEPS = [
  // İki taban seçilebilir: kase yarım yarım dolar (ilk seçilen solda, ikincisi sağda), her birinin yarı fiyatı alınır.
  { key: "base", short: "Taban", title: "Tabanını seç", hint: "1 seçim · ya da 2 taban yarım yarım", mode: "half", items: bowlBases, min: 1, max: 2, priceStyle: "plain" },
  { key: "mezes", short: "Meze", title: "Mezeni seç", hint: "3 seçim · fiyata dahil", mode: "multi", items: bowlMezes, min: 3, max: 3, priceStyle: "included" },
  { key: "protein", short: "Protein", title: "Proteinini seç", hint: "1 seçim · fiyata eklenir", mode: "single", items: bowlProteins, priceStyle: "plus" },
  { key: "extras", short: "Extra", title: "Extra ekle", hint: "İsteğe bağlı · en fazla 5 · fiyata eklenir", mode: "multi", items: bowlToppings, max: 5, priceStyle: "plus" },
  { key: "garnish", short: "Garnitür", title: "Garnitür ekle", hint: "İsteğe bağlı · ücretsiz", mode: "multi", items: bowlGarnishes, priceStyle: "none" },
  { key: "sauces", short: "Sos", title: "Sosla tatlandır", hint: "İsteğe bağlı · en fazla 2 · ücretsiz", mode: "multi", items: bowlSauces, max: 2, priceStyle: "none" },
  { key: "drinks", short: "İçecek", title: "İçecek ekle", hint: "İsteğe bağlı · birden fazla seçebilirsin", mode: "multi", groups: drinkGroups, priceStyle: "plus" },
];
const SUMMARY = STEPS.length;
const EMPTY = { base: [], mezes: [], protein: null, extras: [], garnish: [], sauces: [], drinks: [] };

// İki taban seçilince her tabanın yarı fiyatı alınır (küsurat yukarı yuvarlanır).
const halfPrice = (b, bases) => (bases.length === 2 ? Math.ceil(b.price / 2) : b.price);
const basesPrice = (bases) => bases.reduce((t, b) => t + halfPrice(b, bases), 0);

// Seçilen kimliklerden malzeme nesnelerini ve fiyatları çıkarır (oluşturucu ve sepet ortak).
function resolveSel(sel) {
  const r = {
    bases: sel.base.map((id) => findIn(bowlBases, id)),
    mezes: sel.mezes.map((id) => findIn(bowlMezes, id)),
    protein: findIn(bowlProteins, sel.protein),
    extras: sel.extras.map((id) => findIn(bowlToppings, id)),
    garnish: sel.garnish.map((id) => findIn(bowlGarnishes, id)),
    sauces: sel.sauces.map((id) => findIn(bowlSauces, id)),
    drinks: sel.drinks.map((id) => findIn(allDrinks, id)),
  };
  r.base = r.bases[0] || null;
  r.bowlPrice = basesPrice(r.bases) + (r.protein?.price || 0) + sum(r.extras);
  r.total = r.bowlPrice + sum(r.drinks);
  return r;
}

// SEPET: telefonda sayfa yenilense de kaybolmasın diye tarayıcıda saklanır.
const CART_KEY = "bowlbloom-cart";
const loadCart = () => {
  try {
    const v = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const saveCart = (cart) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    /* depolama kapalıysa sepet yalnızca bu sayfada kalır */
  }
};

// MASA: masadaki QR'da ?masa=7 varsa o; yoksa bu oturum için rastgele bir masa (1-24).
function tableNumber() {
  const fromUrl = parseInt(new URLSearchParams(window.location.search).get("masa"), 10);
  if (fromUrl > 0) return fromUrl;
  try {
    const saved = parseInt(sessionStorage.getItem("bowlbloom-masa"), 10);
    if (saved > 0) return saved;
    const n = 1 + Math.floor(Math.random() * 24);
    sessionStorage.setItem("bowlbloom-masa", String(n));
    return n;
  } catch {
    return 1 + Math.floor(Math.random() * 24);
  }
}

const isDone = (step, sel) => {
  if (step.mode === "single") return sel[step.key] != null;
  if (step.min) return sel[step.key].length >= step.min;
  return true;
};

export default function Builder() {
  const [sel, setSel] = useState(EMPTY);
  const [step, setStep] = useState(0);
  const [cart, setCart] = useState(loadCart);
  const [table] = useState(tableNumber);
  // sheet: null | "cart" | { sent: {...} } (mutfağa gönderilen sipariş)
  const [sheet, setSheet] = useState(null);
  const [dropReady, setDropReady] = useState(false);
  const bowlRef = useRef(null);
  const ghostRef = useRef(null);
  const dragRef = useRef(null);

  const resolved = resolveSel(sel);
  const { bowlPrice, total } = resolved;

  useEffect(() => saveCart(cart), [cart]);
  const cartTotal = cart.reduce((t, it) => t + resolveSel(it.sel).total, 0);

  const canReach = (i) => STEPS.slice(0, i).every((s) => isDone(s, sel));
  const current = STEPS[step];

  const go = (i) => {
    setStep(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggle = (s, id) => {
    setSel((prev) => {
      if (s.mode === "single") return { ...prev, [s.key]: id };
      const list = prev[s.key];
      // Yarım yarım taban: üçüncü seçim sağdaki yarımı değiştirir, soldaki yerinde kalır.
      if (s.mode === "half" && !list.includes(id) && list.length >= s.max) return { ...prev, [s.key]: [list[0], id] };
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
    primaryLabel = `Sepete ekle · ${fmt(total)}`;
  }

  const onPrimary = () => {
    if (step < SUMMARY) return go(step + 1);
    // Bowl sepete girer, oluşturucu bir sonraki bowl için baştan başlar.
    setCart((c) => [...c, { key: Date.now(), sel }]);
    reset();
    setSheet("cart");
  };

  const confirmCart = () => {
    const sent = { code: Math.floor(100 + Math.random() * 900), table, items: cart, total: cartTotal };
    setCart([]);
    setSheet({ sent });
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
                {resolved.bases.length ? resolved.bases.map((b) => b.name).join(" + ") : "Taban seçilmedi"}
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
          {cart.length > 0 && (
            <button type="button" className="btn ghost cart-btn" onClick={() => setSheet("cart")} aria-label={`Sepet, ${cart.length} bowl`}>
              <CartIcon />
              <span className="cart-count">{cart.length}</span>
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

      {sheet === "cart" && (
        <CartSheet
          cart={cart}
          table={table}
          total={cartTotal}
          onRemove={(key) => setCart((c) => c.filter((it) => it.key !== key))}
          onMore={() => setSheet(null)}
          onConfirm={confirmCart}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet?.sent && <SentSheet sent={sheet.sent} onClose={() => setSheet(null)} />}
    </section>
  );
}

function StepView({ step, sel, onToggle, drag }) {
  const chosen = sel[step.key];
  const isOn = (id) => (step.mode === "single" ? chosen === id : chosen.includes(id));
  // Yarım yarım tabanda seçenekler kilitlenmez: üçüncü seçim sağdaki yarımı değiştirir.
  const full = step.mode !== "half" && step.max && chosen.length >= step.max;

  const renderOpt = (item) => (
    <Option
      key={item.id}
      item={item}
      on={isOn(item.id)}
      disabled={!isOn(item.id) && full}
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
  const sub = [item.en, item.note].filter(Boolean).join(" · ");
  let price = null;
  if (priceStyle === "plain") price = fmt(item.price);
  else if (priceStyle === "plus") price = `+${fmt(item.price)}`;
  else if (priceStyle === "included") price = "Dahil";

  return (
    <button
      type="button"
      className={`opt${on ? " on" : ""}${thumb ? " has-thumb" : ""}`}
      data-action={on ? (mode === "single" ? "Seçili" : "Çıkar") : mode === "multi" ? "Ekle" : "Seç"}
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
    {
      label: resolved.bases.length === 2 ? "TABAN · YARIM YARIM" : "TABAN", step: 0,
      items: resolved.bases.map((b) => ({ ...b, price: halfPrice(b, resolved.bases), label: resolved.bases.length === 2 ? `${b.name} (yarım)` : b.name })),
    },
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

function bowlTitle(r) {
  return [r.bases.map((b) => b.name).join(" + "), r.protein?.name].filter(Boolean).join(" · ");
}

function bowlDetail(r) {
  return [
    r.mezes.length && r.mezes.map((m) => m.name).join(", "),
    r.extras.length && `+ ${r.extras.map((e) => e.name).join(", ")}`,
    r.sauces.length && `${r.sauces.map((s) => s.name).join(", ")} sos`,
  ]
    .filter(Boolean)
    .join(" · ");
}

function TableBadge({ table }) {
  return (
    <div className="table-badge">
      <span>Masa</span>
      <strong>{table}</strong>
    </div>
  );
}

function CartSheet({ cart, table, total, onRemove, onMore, onConfirm, onClose }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="cart-title" onClick={onClose}>
      <div className="sheet cart" onClick={(e) => e.stopPropagation()}>
        <div className="cart-head">
          <div>
            <p className="eyebrow">Sepetin</p>
            <h2 id="cart-title">{cart.length ? `${cart.length} bowl` : "Sepet boş"}</h2>
          </div>
          <TableBadge table={table} />
        </div>

        {cart.length === 0 ? (
          <p className="muted cart-empty">Henüz sepete bowl eklemedin.</p>
        ) : (
          <ul className="cart-list">
            {cart.map((it, i) => {
              const r = resolveSel(it.sel);
              return (
                <li key={it.key} className="cart-item">
                  <div className="cart-art">
                    <PhotoBowl sel={r} label={`${i + 1}. bowl`} />
                  </div>
                  <div className="cart-text">
                    <strong>{bowlTitle(r)}</strong>
                    <span>{bowlDetail(r)}</span>
                    {r.drinks.length > 0 && <span>İçecek: {r.drinks.map((d) => d.label || d.name).join(", ")}</span>}
                    <button type="button" className="link cart-remove" onClick={() => onRemove(it.key)}>
                      Çıkar
                    </button>
                  </div>
                  <div className="cart-price">{fmt(r.total)}</div>
                </li>
              );
            })}
          </ul>
        )}

        {cart.length > 0 && (
          <div className="cart-total">
            <span>Toplam</span>
            <strong>{fmt(total)}</strong>
          </div>
        )}

        <div className="sheet-actions">
          <button type="button" className="btn ghost" onClick={onMore}>
            {cart.length ? "Bir bowl daha" : "Bowl oluştur"}
          </button>
          {cart.length > 0 && (
            <button type="button" className="btn primary grow" onClick={onConfirm}>
              Sepeti onayla
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SentSheet({ sent, onClose }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="sent-title" onClick={onClose}>
      <div className="sheet sent" onClick={(e) => e.stopPropagation()}>
        <div className="sent-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 id="sent-title">Siparişin mutfağa iletildi!</h2>
        <p className="muted">Hazır olunca masana getireceğiz.</p>

        <div className="sent-info">
          <div>
            <span>Masa</span>
            <strong>{sent.table}</strong>
          </div>
          <div>
            <span>Sipariş no</span>
            <strong>#{sent.code}</strong>
          </div>
        </div>

        <ul className="sent-list">
          {sent.items.map((it) => {
            const r = resolveSel(it.sel);
            return (
              <li key={it.key}>
                <span>
                  {bowlTitle(r)}
                  {r.drinks.length > 0 && ` + ${r.drinks.length} içecek`}
                </span>
                <span>{fmt(r.total)}</span>
              </li>
            );
          })}
          <li className="sent-total">
            <span>Toplam</span>
            <span>{fmt(sent.total)}</span>
          </li>
        </ul>

        <p className="demo-note">Örnek site olduğu için sipariş gerçek bir mutfağa gitmez.</p>
        <div className="sheet-actions">
          <button type="button" className="btn primary grow" onClick={onClose}>
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.5-1.2L20.5 8H6.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9.5" cy="19.5" r="1.4" fill="currentColor" />
      <circle cx="17" cy="19.5" r="1.4" fill="currentColor" />
    </svg>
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
