import { GA_COOKIE_MAX_AGE } from "../../data/cookiePolicy";

const measurementId = process.env.REACT_APP_GA_MEASUREMENT_ID?.trim();
const enabled = /^G-[A-Z0-9]+$/.test(measurementId || "");
const denied = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

let script;
let loaded = false;
let configured = false;
let pendingPage;
let lastPage;

function clearCookies() {
  const names = document.cookie.split(";")
    .map((cookie) => cookie.trim().split("=")[0])
    .filter((name) => /^_ga(?:_[A-Z0-9]+)?$/i.test(name));
  const labels = window.location.hostname.split(".");
  for (const name of names) {
    const expired = `${name}=; Max-Age=0; Path=/`;
    document.cookie = expired;
    for (let i = 0; i < labels.length - 1; i++) {
      document.cookie = `${expired}; Domain=${labels.slice(i).join(".")}`;
    }
  }
}

export function stopAnalytics({ clear = true } = {}) {
  if (enabled) window[`ga-disable-${measurementId}`] = true;
  pendingPage = undefined;
  lastPage = undefined;
  if (clear) clearCookies();
}

function sendPage() {
  if (!loaded || !pendingPage || window[`ga-disable-${measurementId}`]) return;
  const { pathname, title } = pendingPage;
  if (lastPage === pathname) return;

  const pageLocation = window.location.origin + pathname;
  const pageReferrer = lastPage ? window.location.origin + lastPage : "";
  window.dataLayer = window.dataLayer || [];
  function tag() {
    window.dataLayer.push(arguments);
  }
  if (!configured) {
    tag("consent", "default", denied);
    tag("consent", "update", { ...denied, analytics_storage: "granted" });
    tag("js", new Date());
    tag("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: GA_COOKIE_MAX_AGE,
      cookie_update: false,
      cookie_path: "/",
      page_location: pageLocation,
      page_referrer: pageReferrer,
    });
    configured = true;
  } else {
    // Update the context for any subsequent events the Analytics property allows.
    tag("set", { page_location: pageLocation, page_referrer: pageReferrer });
  }
  tag("event", "page_view", { send_to: measurementId, page_location: pageLocation, page_referrer: pageReferrer, page_title: title });
  lastPage = pathname;
}

export function trackPage(pathname, title) {
  if (!enabled) return;
  pendingPage = { pathname, title };
  window[`ga-disable-${measurementId}`] = false;
  if (!script) {
    script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.onload = () => {
      loaded = true;
      sendPage();
    };
    script.onerror = () => {
      script.remove();
      script = undefined;
    };
    document.head.append(script);
  }
  sendPage();
}
