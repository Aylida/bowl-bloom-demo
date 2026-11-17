import { lazy, Suspense, useEffect } from "react";
import MenuPage from "./menu-ui/MenuPage";
import Home from "./menu-ui/Home";
import Corporate from "./corporate/Corporate";
import { business, menu } from "./business";
import Builder from "./components/Builder";
import QrPage from "./components/QrPage";
import { BowlFilters } from "./components/bowl/PhotoBowl";
import { PRICE_VALID_DATE } from "./data/menu";
import Logo from "./components/Logo";

const StaffApp = lazy(() => import("./staff/StaffApp"));

// Sayfalar:
//   /menu  → yalnızca QR menü (menü QR'ı buraya açılır)
//   /bowl  → yalnızca bowl oluşturucu (bowl QR'ı buraya açılır)
//   /kurumsal → Bowl Bloom kurumsal sitesi (hakkımızda, şubeler, kurumsal hizmetler, iletişim)
//   /qr    → işletme için: iki QR'ı da basılabilir kartlar halinde gösterir
//   /      → ana sayfa: fotoğraf + "Menü" ve "Bowl Oluştur" butonları
const route = () => window.location.pathname.replace(/\/+$/, "").split("/")[1] || "";

export default function App() {
  const page = route();

  useEffect(() => {
    document.documentElement.classList.add("no-tabs");
  }, []);

  if (page === "personel") {
    return <Suspense fallback={null}><StaffApp /></Suspense>;
  }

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
  if (page === "kurumsal") {
    return <Corporate business={business} />;
  }
  if (page === "qr") {
    return (
      <Shell tag="QR Kartları">
        <QrPage />
      </Shell>
    );
  }
  return <Home business={business} />;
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

function Masthead({ tag }) {
  return (
    <header className="masthead">
      <div className="wrap">
        <a className="brand" href="/" aria-label="Bowl Bloom ana sayfa">
          <Logo />
          Bowl Bloom
        </a>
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
