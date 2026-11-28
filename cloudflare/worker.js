// demo.gastrocosmic.com — Cloudflare Worker.
// Statik dosyalar önce doğrudan sunulur; bu kod yalnızca dosya BULUNAMAYINCA çalışır:
// uygulama içi yollar ilgili uygulamanın index.html'ine gider, kök ve bilinmeyen yollar QR menüye.
const APPS = ["/qrmenu", "/bowlbloom"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const app = APPS.find((p) => url.pathname === p || url.pathname.startsWith(p + "/"));
    if (!app) return Response.redirect(`${url.origin}/qrmenu/`, 302);
    url.pathname = app + "/";
    return env.ASSETS.fetch(new Request(url, request));
  },
};
