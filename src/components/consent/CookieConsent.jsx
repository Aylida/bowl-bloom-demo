import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { FiSettings, FiX } from "react-icons/fi";
import { LuCookie } from "react-icons/lu";
import { useLocation } from "react-router-dom";
import { CONSENT_KEY, CONSENT_MAX_AGE, readPreference, savePreference } from "../../data/cookiePolicy";
import metadata from "../../data/pageMetadata.json";
import { resolveSeoPath } from "../../data/seo.mjs";
import { legalPaths } from "../../data/legalConfig";
import SiteLink from "../navigation/SiteLink";
import { stopAnalytics, trackPage } from "./analytics";
import "./CookieConsent.css";

const CookiePreferences = createContext(null);

export function CookiePreferencesButton() {
  const open = useContext(CookiePreferences);
  return open && <button type="button" className="cookie-footer-button" onClick={open}>Çerez Tercihleri</button>;
}

export default function CookieConsent({ children }) {
  const { pathname, search } = useLocation();
  const path = resolveSeoPath(pathname, search, metadata);
  const embedded = path === "/embed/bowl-builder";
  const excluded = embedded || path === "/404" || path.startsWith("/dev/");
  const [preference, setPreference] = useState(() => readPreference() || null);
  const [analytics, setAnalytics] = useState(false);
  const dialog = useRef(null);
  const banner = useRef(null);

  useEffect(() => {
    const refresh = () => {
      const next = readPreference();
      if (next === undefined) return;
      if (!next?.analytics && !embedded) stopAnalytics();
      setPreference(next);
    };
    const sync = (event) => {
      if (event.key !== CONSENT_KEY && event.key !== null) return;
      refresh();
    };
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [embedded]);

  useEffect(() => {
    if (!preference) return undefined;
    let timer;
    const expire = () => {
      const remaining = Date.parse(preference.decidedAt) + CONSENT_MAX_AGE - Date.now();
      if (remaining <= 0) {
        const next = readPreference();
        if (!next?.analytics && !embedded) stopAnalytics();
        setPreference(next || null);
      } else {
        timer = setTimeout(expire, Math.min(remaining, 2147483647));
      }
    };
    expire();
    return () => clearTimeout(timer);
  }, [preference, embedded]);

  useEffect(() => {
    if (excluded || !preference?.analytics
      || Date.now() - Date.parse(preference.decidedAt) >= CONSENT_MAX_AGE) {
      stopAnalytics({ clear: !embedded });
      return;
    }
    trackPage(path, document.title);
  }, [embedded, excluded, path, preference]);

  // Sabit banner sayfanın altını örtmesin: açıkken yüksekliğini --cookie-banner-space olarak yayınla,
  // footer bu kadar boşluk bırakır ve yasal linkler banner'ın üstüne kaydırılabilir.
  useEffect(() => {
    const el = banner.current;
    const root = document.documentElement;
    if (!el) return undefined;
    const update = () => root.style.setProperty("--cookie-banner-space", `${Math.ceil(el.getBoundingClientRect().height) + 24}px`);
    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      root.style.removeProperty("--cookie-banner-space");
    };
  }, [excluded, preference]);

  function open() {
    setAnalytics(preference?.analytics === true);
    dialog.current.showModal();
  }

  function choose(allow) {
    if (!allow) stopAnalytics();
    const next = savePreference(allow);
    if (dialog.current.open) dialog.current.close();
    if (banner.current?.contains(document.activeElement)) {
      const main = document.querySelector("main");
      if (main) {
        if (!main.hasAttribute("tabindex")) main.tabIndex = -1;
        main.focus({ preventScroll: true });
      }
    }
    setPreference(next);
  }

  return (
    <CookiePreferences.Provider value={embedded ? null : open}>
      {children}
      {!excluded && !preference && (
        <section ref={banner} className="cookie-banner" aria-labelledby="cookie-banner-title">
          <h2 id="cookie-banner-title"><LuCookie aria-hidden="true" /> Çerez tercihleri</h2>
          <p>Web sitemizde size daha iyi bir deneyim sunmak ve hizmetlerimizi geliştirmek için çerezler kullanıyoruz. Çerez tercihlerinizi dilediğiniz zaman değiştirebilirsiniz.</p>
          <div className="cookie-actions">
            <button type="button" onClick={() => choose(true)}>Kabul et</button>
            <button type="button" onClick={() => choose(false)}>Reddet</button>
          </div>
          <div className="cookie-links">
            <SiteLink href={legalPaths.cookies}>Çerez Politikası</SiteLink>
            <button className="cookie-text-action" type="button" onClick={open}>
              <FiSettings aria-hidden="true" /> Tercihlerimi yönet
            </button>
          </div>
        </section>
      )}
      {!embedded && <dialog ref={dialog} className="cookie-dialog" aria-labelledby="cookie-dialog-title">
        <div className="cookie-dialog-heading">
          <h2 id="cookie-dialog-title"><LuCookie aria-hidden="true" /> Çerez tercihleri</h2>
          <button className="cookie-close" type="button" aria-label="Çerez tercihlerini kapat" onClick={() => dialog.current.close()}><FiX aria-hidden="true" /></button>
        </div>
        <div className="cookie-category">
          <h3>Zorunlu <span>Her zaman etkin</span></h3>
          <p>Tercihinizi hatırlar ve örnek talep formunun güvenli çalışmasına yardımcı olur.</p>
        </div>
        <div className="cookie-category">
          <label>
            <span>Analitik</span>
            <input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} />
          </label>
          <p>Google Analytics, izin verdiğinizde hangi sayfaların ziyaret edildiğini ölçer.</p>
        </div>
        <div className="cookie-actions">
          <button type="button" onClick={() => choose(true)}>Kabul et</button>
          <button type="button" onClick={() => choose(false)}>Reddet</button>
        </div>
        <div className="cookie-links">
          <SiteLink href={legalPaths.cookies} onClick={() => dialog.current.close()}>Çerez Politikası</SiteLink>
          <button type="button" className="cookie-text-action" onClick={() => choose(analytics)}>Tercihlerimi kaydet</button>
        </div>
      </dialog>}
    </CookiePreferences.Provider>
  );
}
