import { useCallback, useEffect, useRef, useState } from "react";
import PhotoBowl from "./bowl/PhotoBowl";
import { drinkGroups, allDrinks, findIn } from "../data/menu";
import { bowlBases, bowlMezes, bowlProteins, bowlToppings, bowlGarnishes, bowlSauces } from "../data/bowlIngredients";
import { fmt, sum } from "../lib/format";
import { loadCart, saveCart, useOpenCartRequest } from "../lib/cart";

// Zorunlu olan yalnızca 1 taban (ya da 2 yarım) ve 1 protein; diğer adımlar isteğe bağlı.
// Malzemeler Hilal Polat'ın bowl-bloom projesinden (data/bowlIngredients.js).
const STEPS = [
  // İki taban seçilebilir: kase yarım yarım dolar (ilk seçilen solda, ikincisi sağda), her birinin yarı fiyatı alınır.
  { key: "base", short: "Taban", title: "Tabanını seç", hint: "1 seçim · ya da 2 taban yarım yarım", mode: "half", items: bowlBases, min: 1, max: 2, priceStyle: "plain" },
  { key: "mezes", short: "Meze", title: "Mezeni seç", hint: "İsteğe bağlı · en fazla 3 · fiyata dahil", mode: "multi", items: bowlMezes, max: 3, priceStyle: "included" },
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
  // Üst şeritteki sepet simgesi (ya da başka sayfadan /bowl#sepet) sepeti açar
  useOpenCartRequest(useCallback(() => setSheet("cart"), []));
  const cartTotal = cart.reduce((t, it) => t + itemTotal(it), 0);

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
      primaryLabel = "Bir seçim yap";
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
    const now = new Date();
    const sent = {
      code: Math.floor(100 + Math.random() * 900),
      table,
      items: cart,
      total: cartTotal,
      time: now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
    };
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
            <button type="button" className="btn ghost cart-btn" onClick={() => setSheet("cart")} aria-label={`Sepete git, ${cart.length} bowl`}>
              <CartIcon />
              <span className="cart-btn-text">Sepete git</span>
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
          onAddDrink={(id) => setCart((c) => [...c, { key: Date.now(), drink: id }])}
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

// Sepet satırı: bowl ({ key, sel }) ya da tek başına içecek ({ key, drink: id })
const drinkOf = (it) => findIn(allDrinks, it.drink);
const itemTotal = (it) => (it.drink ? drinkOf(it)?.price || 0 : resolveSel(it.sel).total);

function cartSummary(cart) {
  const bowls = cart.filter((it) => !it.drink).length;
  const drinks = cart.filter((it) => it.drink).length;
  return [bowls && `${bowls} bowl`, drinks && `${drinks} içecek`].filter(Boolean).join(" · ");
}

function CartSheet({ cart, table, total, onRemove, onAddDrink, onMore, onConfirm, onClose }) {
  const [picking, setPicking] = useState(false);

  if (picking) {
    return (
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="drink-title" onClick={onClose}>
        <div className="sheet cart" onClick={(e) => e.stopPropagation()}>
          <div className="cart-head">
            <div>
              <p className="eyebrow">Sepete ekle</p>
              <h2 id="drink-title">İçecek seç</h2>
            </div>
            <TableBadge table={table} />
          </div>
          {drinkGroups.map((g) => (
            <div key={g.id} className="drink-pick-group">
              <h3>{g.title}</h3>
              {g.items.map((d) => (
                <button type="button" key={d.id} className="drink-pick" onClick={() => { onAddDrink(d.id); setPicking(false); }}>
                  <span className="drink-pick-thumb" aria-hidden="true">{d.thumb ? <img src={d.thumb} alt="" loading="lazy" /> : <DrinkIcon />}</span>
                  <span className="drink-pick-name">{d.label || d.name}</span>
                  <span className="drink-pick-price">+{fmt(d.price)}</span>
                </button>
              ))}
            </div>
          ))}
          <div className="sheet-actions">
            <button type="button" className="btn ghost grow" onClick={() => setPicking(false)}>
              Sepete dön
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="cart-title" onClick={onClose}>
      <div className="sheet cart" onClick={(e) => e.stopPropagation()}>
        <div className="cart-head">
          <div>
            <p className="eyebrow">Sepetin</p>
            <h2 id="cart-title">{cart.length ? cartSummary(cart) : "Sepet boş"}</h2>
          </div>
          <TableBadge table={table} />
        </div>

        {cart.length === 0 ? (
          <p className="muted cart-empty">Sepetin boş. Bir bowl oluştur ya da içecek ekle.</p>
        ) : (
          <ul className="cart-list">
            {cart.map((it, i) => {
              if (it.drink) {
                const d = drinkOf(it);
                return (
                  <li key={it.key} className="cart-item">
                    <div className={`cart-art cart-drink${d?.thumb ? " has-photo" : ""}`} aria-hidden="true">
                      {d?.thumb ? <img src={d.thumb} alt="" /> : <DrinkIcon />}
                    </div>
                    <div className="cart-text">
                      <strong>{d?.label || d?.name}</strong>
                      <span>İçecek</span>
                      <button type="button" className="link cart-remove" onClick={() => onRemove(it.key)}>
                        Çıkar
                      </button>
                    </div>
                    <div className="cart-price">{fmt(d?.price || 0)}</div>
                  </li>
                );
              }
              const r = resolveSel(it.sel);
              return (
                <li key={it.key} className="cart-item">
                  <div className="cart-art">
                    <PhotoBowl sel={r} label={`${i + 1}. bowl`} />
                  </div>
                  <div className="cart-text">
                    <strong>{bowlTitle(r)}</strong>
                    <span>{bowlDetail(r)}</span>
                    {r.drinks.length > 0 && (
                      <span className="cart-drinks">
                        {r.drinks.map((d) => (
                          <span className="cart-drink-chip" key={d.id}>
                            {d.thumb ? <img src={d.thumb} alt="" /> : <DrinkIcon />}
                            {d.label || d.name}
                          </span>
                        ))}
                      </span>
                    )}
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

        <div className="sheet-actions cart-actions">
          <button type="button" className="btn ghost" onClick={onMore}>
            {cart.some((it) => !it.drink) ? "Bir bowl daha" : "Bowl oluştur"}
          </button>
          <button type="button" className="btn ghost" onClick={() => setPicking(true)}>
            İçecek ekle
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

// Sipariş mutfağa gidince: tam ekran kutlama + mutfak fişi + canlı durum (örnek sitede adımlar kendiliğinden ilerler)
const ORDER_STAGES = [
  { label: "Sipariş alındı", note: "Mutfak fişin yazdırıldı" },
  { label: "Hazırlanıyor", note: "Şefimiz bowl'unu hazırlıyor" },
  { label: "Masana geliyor", note: "Birazdan masanda" },
];

function SentSheet({ sent, onClose }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 2600);
    const t2 = setTimeout(() => setStage(2), 9000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="sent-screen" role="dialog" aria-modal="true" aria-labelledby="sent-title">
      <div className="sent-leaves" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} style={{ "--i": i }} />
        ))}
      </div>

      <div className="sent-inner">
        <div className="sent-badge" aria-hidden="true">
          <span className="sent-ring" />
          <span className="sent-ring r2" />
          <svg viewBox="0 0 52 52" width="64" height="64">
            <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2" className="sent-circle" />
            <path d="M15 27.5l7.5 7.5L38 18.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="sent-tick" />
          </svg>
        </div>

        <h2 id="sent-title" className="sent-title">Siparişin mutfakta!</h2>
        <p className="sent-sub">
          Hazır olunca <strong>Masa {sent.table}</strong>'e getireceğiz
        </p>

        <ol className="sent-steps" aria-label="Sipariş durumu">
          {ORDER_STAGES.map((st, i) => (
            <li key={st.label} className={i < stage ? "done" : i === stage ? "now" : ""}>
              <span className="sent-dot" aria-hidden="true" />
              <span className="sent-step-text">
                <strong>{st.label}</strong>
                {i === stage && <small>{st.note}</small>}
              </span>
            </li>
          ))}
        </ol>

        <div className="ticket-slot" aria-hidden="true" />
        <article className="ticket" aria-label="Mutfak fişi">
          <header className="ticket-head">
            <span>MUTFAK FİŞİ</span>
            <span>{sent.time}</span>
          </header>
          <div className="ticket-big">
            <div>
              <small>MASA</small>
              <strong>{sent.table}</strong>
            </div>
            <div>
              <small>SİPARİŞ</small>
              <strong>#{sent.code}</strong>
            </div>
          </div>
          <ul className="ticket-items">
            {sent.items.map((it) => {
              if (it.drink) {
                const d = drinkOf(it);
                return (
                  <li key={it.key}>
                    <span className="ticket-thumb">{d?.thumb ? <img src={d.thumb} alt="" /> : <DrinkIcon />}</span>
                    <span className="ticket-name">1× {d?.label || d?.name}</span>
                    <span className="ticket-price">{fmt(d?.price || 0)}</span>
                  </li>
                );
              }
              const r = resolveSel(it.sel);
              return (
                <li key={it.key}>
                  <span className="ticket-thumb">
                    <PhotoBowl sel={r} label="" />
                  </span>
                  <span className="ticket-name">
                    1× {bowlTitle(r)}
                    {r.drinks.length > 0 && <small>+ {r.drinks.map((d) => d.label || d.name).join(", ")}</small>}
                  </span>
                  <span className="ticket-price">{fmt(r.total)}</span>
                </li>
              );
            })}
          </ul>
          <div className="ticket-total">
            <span>TOPLAM</span>
            <strong>{fmt(sent.total)}</strong>
          </div>
          <p className="ticket-foot">✳ Afiyet olsun ✳</p>
        </article>

        <p className="sent-demo">Örnek site: sipariş gerçek bir mutfağa iletilmez.</p>
        <button type="button" className="btn primary sent-done" onClick={onClose}>
          Tamam
        </button>
      </div>
    </div>
  );
}

function DrinkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28">
      <path d="M6 4h12l-1.6 15.4a2 2 0 0 1-2 1.6H9.6a2 2 0 0 1-2-1.6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6.8 9h10.4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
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
