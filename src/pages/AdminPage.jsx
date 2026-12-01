import React, { useEffect, useMemo, useState } from "react";
import { FiCheck, FiExternalLink, FiLogOut, FiRotateCcw } from "react-icons/fi";
import { boxSizes, extras, formatPrice, products } from "../data/products";
import "./AdminPage.css";

// Restoran paneli (/admin): ürün, kutu ve sos fiyatlarını ve "satışta mı" durumunu değiştirir. Kaydedilen bilgi
// Worker'daki /api/catalog'a gider; müşteri sitesi açılışta okur. Şifre yalnızca bu sekmede tutulur.
// Varsayılan değerler kodda (products.js); panel yalnızca değişiklikleri saklar.

const PW_KEY = "bk-admin-pw";
const defaults = {
  products: Object.fromEntries(products.map((p) => [p.id, { price: p.price, available: true }])),
  boxes: Object.fromEntries(boxSizes.map((b) => [b.id, { price: b.price }])),
  extras: Object.fromEntries(extras.map((e) => [e.id, { price: e.price, available: true }])),
};
const merge = (saved) => {
  const out = JSON.parse(JSON.stringify(defaults));
  for (const group of Object.keys(out)) {
    for (const [id, change] of Object.entries(saved?.[group] || {})) if (out[group][id]) Object.assign(out[group][id], change);
  }
  return out;
};

async function api(path, { method = "GET", password, body } = {}) {
  const res = await fetch(path, {
    method,
    headers: { ...(password != null ? { authorization: `Bearer ${password}` } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

function Login({ onLogin }) {
  const [pw, setPw] = useState("");
  const [state, setState] = useState("idle");
  const submit = async (event) => {
    event.preventDefault();
    setState("busy");
    try {
      const res = await api("/api/login", { method: "POST", password: pw });
      if (res.ok) { sessionStorage.setItem(PW_KEY, pw); onLogin(pw); } else setState(res.status === 401 ? "wrong" : "error");
    } catch { setState("error"); }
  };
  return (
    <main className="adm-login">
      <form onSubmit={submit} className="adm-card">
        <img src="/favicon.svg" alt="" width="48" height="48" />
        <h1>Bakery Bloom <span>Panel</span></h1>
        <label htmlFor="adm-pw">Panel şifresi</label>
        <input id="adm-pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        {state === "wrong" && <p className="adm-error" role="alert">Şifre yanlış.</p>}
        {state === "error" && <p className="adm-error" role="alert">Sunucuya ulaşılamadı. Biraz sonra tekrar dene.</p>}
        <button type="submit" disabled={state === "busy"}>{state === "busy" ? "Kontrol ediliyor…" : "Giriş yap"}</button>
      </form>
    </main>
  );
}

function Row({ item, value, onChange, withStock = true, label }) {
  const changed = value.price !== item.defaultPrice;
  return (
    <tr className={withStock && !value.available ? "is-off" : ""}>
      <td className="adm-name">
        {item.photo && <img src={item.photo} alt="" loading="lazy" />}
        <span><strong>{label}</strong>{item.note && <small>{item.note}</small>}</span>
      </td>
      <td>
        <span className="adm-price">
          <span aria-hidden="true">₺</span>
          <input type="number" min="0" step="1" inputMode="decimal" aria-label={`${label} fiyatı`} value={Number.isFinite(value.price) ? value.price : ""}
            onChange={(e) => onChange({ ...value, price: e.target.value === "" ? NaN : Number(e.target.value) })} />
        </span>
        {changed && Number.isFinite(value.price) && <small className="adm-was">Varsayılan {formatPrice(item.defaultPrice)}</small>}
      </td>
      {withStock ? (
        <td>
          <label className="adm-switch">
            <input type="checkbox" checked={value.available} onChange={(e) => onChange({ ...value, available: e.target.checked })} />
            <i aria-hidden="true" /> <span>{value.available ? "Satışta" : "Tükendi"}</span>
          </label>
        </td>
      ) : <td className="adm-muted">—</td>}
    </tr>
  );
}

export default function AdminPage() {
  // null = giriş yapılmadı; "" = şifresiz giriş (Worker'da şifre tanımlı değilken).
  const [password, setPassword] = useState(() => sessionStorage.getItem(PW_KEY));
  const [catalog, setCatalog] = useState(null);
  const [saved, setSaved] = useState(null);
  const [status, setStatus] = useState("");
  useEffect(() => { document.title = "Bakery Bloom · Panel"; document.documentElement.lang = "tr"; }, []);
  useEffect(() => {
    if (password === null) return;
    api("/api/catalog").then((res) => {
      const merged = merge(res.ok ? res.data : {});
      setCatalog(merged);
      setSaved(JSON.stringify(merged));
      setStatus(res.data?.updatedAt ? `Son kayıt: ${new Date(res.data.updatedAt).toLocaleString("tr-TR")}` : "");
    }).catch(() => setStatus("Katalog okunamadı."));
  }, [password]);
  const dirty = useMemo(() => catalog && JSON.stringify(catalog) !== saved, [catalog, saved]);
  const invalid = useMemo(() => catalog && Object.values(catalog).some((group) => Object.values(group).some((v) => !Number.isFinite(v.price) || v.price < 0)), [catalog]);
  useEffect(() => {
    const warn = (event) => { if (dirty) { event.preventDefault(); event.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (password === null) return <Login onLogin={setPassword} />;
  const set = (group, id) => (value) => setCatalog((current) => ({ ...current, [group]: { ...current[group], [id]: value } }));
  const save = async () => {
    setStatus("Kaydediliyor…");
    const res = await api("/api/catalog", { method: "PUT", password, body: catalog }).catch(() => ({ ok: false }));
    if (res.ok) { setSaved(JSON.stringify(catalog)); setStatus(`Kaydedildi · ${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}. Müşteriler sayfayı yenileyince görür.`); }
    else if (res.status === 401) { sessionStorage.removeItem(PW_KEY); setPassword(null); }
    else setStatus("Kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene.");
  };
  const logout = () => { sessionStorage.removeItem(PW_KEY); setPassword(null); setCatalog(null); };
  const soldOut = catalog ? Object.values(catalog.products).filter((v) => !v.available).length : 0;

  return (
    <div className="adm">
      <header className="adm-head">
        <h1>Bakery Bloom <span>Panel</span></h1>
        <a href="/" target="_blank" rel="noreferrer">Siteyi aç <FiExternalLink aria-hidden="true" /></a>
        <button type="button" className="adm-ghost" onClick={logout}><FiLogOut aria-hidden="true" /> Çıkış</button>
      </header>
      {!catalog ? <p className="adm-loading">Yükleniyor…</p> : (
        <main className="adm-main">
          <section>
            <h2>Ürünler <small>{products.length} ürün · {soldOut ? `${soldOut} tükendi` : "hepsi satışta"}</small></h2>
            <table>
              <thead><tr><th>Ürün</th><th>Fiyat</th><th>Durum</th></tr></thead>
              <tbody>
                {products.map((p) => <Row key={p.id} item={{ ...p, defaultPrice: defaults.products[p.id].price }} label={p.name} value={catalog.products[p.id]} onChange={set("products", p.id)} />)}
              </tbody>
            </table>
          </section>
          <section>
            <h2>Soslar <small>ürün başına</small></h2>
            <table>
              <thead><tr><th>Sos</th><th>Fiyat</th><th>Durum</th></tr></thead>
              <tbody>
                {extras.map((e) => <Row key={e.id} item={{ ...e, defaultPrice: defaults.extras[e.id].price }} label={e.name} value={catalog.extras[e.id]} onChange={set("extras", e.id)} />)}
              </tbody>
            </table>
          </section>
          <section>
            <h2>Kutular</h2>
            <table>
              <thead><tr><th>Kutu</th><th>Fiyat</th><th /></tr></thead>
              <tbody>
                {boxSizes.map((b) => <Row key={b.id} withStock={false} item={{ ...b, note: `${b.capacity} ürünlük`, defaultPrice: defaults.boxes[b.id].price }} label={b.label} value={catalog.boxes[b.id]} onChange={set("boxes", b.id)} />)}
              </tbody>
            </table>
          </section>
        </main>
      )}
      {catalog && (
        <footer className={`adm-save${dirty ? " is-dirty" : ""}`}>
          <p role="status">{invalid ? "Boş ya da geçersiz fiyat var." : dirty ? "Kaydedilmemiş değişiklikler var." : status}</p>
          <button type="button" className="adm-ghost" disabled={!dirty} onClick={() => setCatalog(JSON.parse(saved))}><FiRotateCcw aria-hidden="true" /> Geri al</button>
          <button type="button" disabled={!dirty || invalid} onClick={save}><FiCheck aria-hidden="true" /> Kaydet</button>
        </footer>
      )}
    </div>
  );
}
