import { useEffect, useState } from "react";
import Menu from "./components/Menu";
import Builder from "./components/Builder";
import { BowlFilters } from "./components/bowl/PhotoBowl";
import { PRICE_VALID_DATE } from "./data/menu";

const tabFromHash = () => (window.location.hash === "#bowl" ? "bowl" : "menu");

export default function App() {
  const [tab, setTab] = useState(tabFromHash);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  const open = (t) => {
    if (t === tab) return;
    window.location.hash = t;
  };

  return (
    <>
      <header className="masthead">
        <div className="wrap">
          <a className="brand" href="#menu" onClick={() => open("menu")}>
            <Logo />
            Bowl Bloom
          </a>
          <span className="masthead-tag">Taze bowl & kahve</span>
        </div>
      </header>

      <nav className="tabs" aria-label="Bölümler">
        <div className="wrap">
          <div className="seg" role="tablist">
            <button type="button" role="tab" aria-selected={tab === "menu"} onClick={() => open("menu")}>
              <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
                <path d="M4 5h12M4 10h12M4 15h8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
              Menü
            </button>
            <button type="button" role="tab" aria-selected={tab === "bowl"} onClick={() => open("bowl")}>
              <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
                <path d="M2.5 9h15a7.5 7.5 0 0 1-15 0z" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                <path d="M7 6.5c0-1.6 1.2-2.8 3-3 0 1.6-1.2 2.8-3 3zM10 6c.4-1.5 1.8-2.3 3.4-2-.4 1.5-1.8 2.3-3.4 2z" fill="currentColor" />
              </svg>
              Bowl Oluştur
            </button>
          </div>
        </div>
      </nav>

      <main>
        <div hidden={tab !== "menu"}>
          <Menu active={tab === "menu"} onBuild={() => open("bowl")} />
        </div>
        <div hidden={tab !== "bowl"}>
          <Builder />
        </div>
      </main>

      <BowlFilters />

      <footer className={`foot${tab === "bowl" ? " with-bar" : ""}`}>
        <div className="wrap">
          <p>
            Fiyat geçerlilik tarihi: <strong>{PRICE_VALID_DATE}</strong>
          </p>
          <p className="muted">Bowl Bloom · örnek restoran sitesi</p>
        </div>
      </footer>
    </>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#2e4b37" />
      <path d="M8 21h24a12 12 0 0 1-24 0z" fill="#f6f2ea" />
      <ellipse cx="15.5" cy="15" rx="3.2" ry="5.2" transform="rotate(-28 15.5 15)" fill="#e2644a" />
      <ellipse cx="24.5" cy="15" rx="3.2" ry="5.2" transform="rotate(28 24.5 15)" fill="#f2b84b" />
      <ellipse cx="20" cy="12.5" rx="3.2" ry="5.6" fill="#9cc56f" />
    </svg>
  );
}
