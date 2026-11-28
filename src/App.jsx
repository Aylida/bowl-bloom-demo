import { useEffect } from "react";
import MenuPage from "./menu-ui/MenuPage";
import Home from "./menu-ui/Home";
import Corporate from "./corporate/Corporate";
import { business, menu } from "./business";
import Builder from "./components/Builder";
import QrPage from "./components/QrPage";
import { BowlFilters } from "./components/bowl/PhotoBowl";
import { PRICE_VALID_DATE } from "./data/menu";
import Logo from "./components/Logo";
import { openCart, useCartCount } from "./lib/cart";
import { APP_BASE, appHref } from "./lib/base";

// Sayfalar:
//   /menu  → yalnızca QR menü (menü QR'ı buraya açılır)
//   /bowl  → yalnızca bowl oluşturucu (bowl QR'ı buraya açılır)
//   /kurumsal → Bowl Bloom kurumsal sitesi (hakkımızda, şubeler, kurumsal hizmetler, iletişim)
//   /qr    → işletme için: iki QR'ı da basılabilir kartlar halinde gösterir
//   /      → ana sayfa: fotoğraf + "Menü" ve "Bowl Oluştur" butonları
const route = () => {
  const path = window.location.pathname;
  const rest = APP_BASE && path.startsWith(APP_BASE) ? path.slice(APP_BASE.length) : path;
  return rest.replace(/\/+$/, "").split("/")[1] || "";
};

export default function App() {
  const page = route();

  useEffect(() => {
    document.documentElement.classList.add("no-tabs");
  }, []);

  if (page === "menu") {
    return <MenuPage business={business} menu={menu} />;
  }
  if (page === "bowl") {
    return (
      <Shell tag="Bowl Oluştur" withBar showCart>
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

function Shell({ tag, withBar = false, showCart = false, children }) {
  return (
    <>
      <Masthead tag={tag} showCart={showCart} />
      <main>{children}</main>
      <BowlFilters />
      <Footer withBar={withBar} />
    </>
  );
}

function Masthead({ tag, showCart }) {
  return (
    <header className="masthead">
      <div className="wrap">
        <a className="brand" href={appHref("/")} aria-label="Bowl Bloom ana sayfa">
          <Logo />
          Bowl Bloom
        </a>
        <div className="masthead-right">
          <span className="masthead-tag">{tag}</span>
          {showCart && <CartLink />}
        </div>
      </div>
    </header>
  );
}

// Sağ üstteki sepet simgesi: sepetteki bowl sayısını gösterir, basınca sepeti açar.
function CartLink() {
  const count = useCartCount();
  return (
    <button type="button" className="cart-link" onClick={openCart} aria-label={count ? `Sepete git, ${count} bowl` : "Sepete git, sepet boş"}>
      {/* Alttaki "Sepete git" düğmesiyle aynı alışveriş arabası simgesi */}
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.5-1.2L20.5 8H6.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9.5" cy="19.5" r="1.4" fill="currentColor" />
        <circle cx="17" cy="19.5" r="1.4" fill="currentColor" />
      </svg>
      {count > 0 && <span className="cart-link-count">{count}</span>}
    </button>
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
