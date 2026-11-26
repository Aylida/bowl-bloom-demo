// Canlıda QR menü gastrocosmic.com/qrmenu/ altında yayınlanır (kök hizmet sitesinde).
// Geliştirmede (localhost:3002/3003) kökten çalışır.
export const APP_BASE = import.meta.env.PROD ? "/qrmenu" : "";
export const appHref = (path = "/") => APP_BASE + path;
