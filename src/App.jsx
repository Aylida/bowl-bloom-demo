import { useEffect, useState } from "react";
import MenuPage from "./menu-ui/MenuPage";
import { business, menu } from "./business";
import Builder from "./components/Builder";
import QrPage from "./components/QrPage";
import { BowlFilters } from "./components/bowl/PhotoBowl";
import { PRICE_VALID_DATE } from "./data/menu";
import Logo from "./components/Logo";

// Sayfalar:
//   /menu  → yalnızca QR menü (menü QR'ı buraya açılır)
//   /bowl  → yalnızca bowl oluşturucu (bowl QR'ı buraya açılır)
//   /qr    → işletme için: iki QR'ı da basılabilir kartlar halinde gösterir
//   /      → ikisi birlikte, sekmeli
const route = () => window.location.pathname.replace(/\/+$/, "").split("/")[1] || "";

export default function App() {
  const page = route();

  useEffect(() => {
    document.documentElement.classList.toggle("no-tabs", page !== "");
  }, [page]);

  if (page === "menu") {
    return <MenuPage business={business} menu={menu} />;
  }
  if (page === "bowl") {
    return (
      <Shell tag="Bowl Oluştur" withBar>
        <Builder />
      </Shell>
    );
  }
  if (page === "qr") {
    return (
      <Shell tag="QR Kartları">
        <QrPage />
      </Shell>
    );
  }
  return <Tabbed />;
}

function Shell({ tag, withBar = false, children }) {
  return (
    <>
      <Masthead tag={tag} />
      <main>{children}</main>
      <BowlFilters />
      <Footer withBar={withBar} />
    </>
  );
}

const tabFromHash = () => (window.location.hash === "#bowl" ? "bowl" : "menu");

function Tabbed() {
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
      <Masthead tag="Taze bowl & kahve" />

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
          <MenuPage business={business} menu={menu} embedded active={tab === "menu"} />
        </div>
        <div hidden={tab !== "bowl"}>
          <Builder />
        </div>
      </main>

      <BowlFilters />
      <Footer withBar={tab === "bowl"} />
    </>
  );
}

function Masthead({ tag }) {
  return (
    <header className="masthead">
      <div className="wrap">
        <span className="brand">
          <Logo />
          Bowl Bloom
        </span>
        <span className="masthead-tag">{tag}</span>
      </div>
    </header>
  );
}

function Footer({ withBar }) {
  return (
    <footer className={`foot${withBar ? " with-bar" : ""}`}>
      <div className="wrap">
        <p>
          Fiyat geçerlilik tarihi: <strong>{PRICE_VALID_DATE}</strong>
        </p>
        <p className="muted">Bowl Bloom · örnek restoran sitesi</p>
      </div>
    </footer>
  );
}
