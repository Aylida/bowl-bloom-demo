// bakery.gastrocosmic.com Worker'ı: statik siteyi sunar, yönetim paneli için küçük bir API içerir.
//   GET  /api/catalog  → restoranın kaydettiği fiyat/stok değişiklikleri (herkese açık, site açılışta okur)
//   PUT  /api/catalog  → değişiklikleri kaydeder (Authorization: Bearer <ADMIN_PASSWORD>)
//   POST /api/login    → panel girişinde şifreyi doğrular
// Veri KV'de (CATALOG bağlaması, "catalog" anahtarı) tek bir JSON olarak durur. Şifre Worker gizli değişkenidir:

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

// Şifre karşılaştırması sabit sürede yapılır (karakter karakter zamanlamadan tahmin edilemesin).
async function sameSecret(given, expected) {
  if (!expected || typeof given !== "string") return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(given)), crypto.subtle.digest("SHA-256", enc.encode(expected))]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i += 1) diff |= x[i] ^ y[i];
  return diff === 0;
}
// ADMIN_PASSWORD tanımlı değilse (şimdilik böyle) panel şifresiz açıktır: boş şifreyle girilir. Şifre koymak için:
//   npx wrangler secret put ADMIN_PASSWORD --config cloudflare/wrangler.jsonc
const authorized = (request, env) => (!env.ADMIN_PASSWORD
  ? Promise.resolve(true)
  : sameSecret((request.headers.get("authorization") || "").replace(/^Bearer\s*/i, ""), env.ADMIN_PASSWORD));
const slowDown = () => new Promise((resolve) => setTimeout(resolve, 800)); // yanlış şifre denemelerini yavaşlatır

// Yalnızca bilinen biçim kaydedilir: { products|boxes|extras: { [id]: { price?, available? } } }.
function cleanCatalog(input) {
  if (!input || typeof input !== "object") return null;
  const out = { updatedAt: new Date().toISOString() };
  for (const group of ["products", "boxes", "extras"]) {
    const src = input[group];
    if (!src || typeof src !== "object") continue;
    out[group] = {};
    for (const [id, change] of Object.entries(src).slice(0, 200)) {
      if (!/^[a-z0-9-]{1,40}$/.test(id) || !change || typeof change !== "object") continue;
      const item = {};
      if (Number.isFinite(change.price) && change.price >= 0 && change.price < 100000) item.price = Math.round(change.price * 100) / 100;
      if (typeof change.available === "boolean") item.available = change.available;
      out[group][id] = item;
    }
  }
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    if (url.pathname === "/api/catalog" && request.method === "GET") {
      const saved = await env.CATALOG.get("catalog", "json");
      return json(saved || {});
    }
    if (url.pathname === "/api/login" && request.method === "POST") {
      if (await authorized(request, env)) return json({ ok: true });
      await slowDown();
      return json({ ok: false }, 401);
    }
    if (url.pathname === "/api/catalog" && request.method === "PUT") {
      if (!(await authorized(request, env))) { await slowDown(); return json({ ok: false, error: "unauthorized" }, 401); }
      const text = await request.text();
      if (text.length > 50000) return json({ ok: false, error: "too_large" }, 413);
      let body;
      try { body = JSON.parse(text); } catch { return json({ ok: false, error: "bad_json" }, 400); }
      const catalog = cleanCatalog(body);
      if (!catalog) return json({ ok: false, error: "bad_catalog" }, 400);
      await env.CATALOG.put("catalog", JSON.stringify(catalog));
      return json({ ok: true, catalog });
    }
    return json({ ok: false, error: "not_found" }, 404);
  },
};
