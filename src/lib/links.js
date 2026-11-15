/* global __LAN_HOST__ */
import { business } from "../data/business";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1", "[::1]"];
export const isLocalHost = () => LOCAL_HOSTS.includes(window.location.hostname);

// Telefonların açabileceği site adresi. localhost'tan bakılıyorsa Wi-Fi adresine çevrilir.
export function publicOrigin() {
  const { protocol, hostname, port, origin } = window.location;
  if (import.meta.env.DEV && isLocalHost() && __LAN_HOST__) {
    return `${protocol}//${__LAN_HOST__}${port ? `:${port}` : ""}`;
  }
  return hostname ? origin : "";
}

// Bowl builder adresi. Yayında VITE_BUILDER_URL, geliştirmede aynı bilgisayarın 3001 portu.
export function builderUrl({ preset } = {}) {
  let base = import.meta.env.VITE_BUILDER_URL;
  if (!base && import.meta.env.DEV) base = `${window.location.protocol}//${window.location.hostname}:3001/`;
  if (!base) return null;
  const url = new URL(base);
  url.searchParams.set("view", "embed");
  if (preset) url.searchParams.set("preset", preset);
  return url.toString();
}

export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.mapsQuery)}`;
export const phoneHref = business.phone ? `tel:${business.phone.replace(/[^\d+]/g, "")}` : null;
export const whatsappHref = /^\d{10,15}$/.test(business.whatsapp) ? `https://wa.me/${business.whatsapp}` : null;
