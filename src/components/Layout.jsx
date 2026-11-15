import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { business } from "../data/business";
import { useTable } from "../lib/table";
import Icon from "./Icon";

const NAV = [
  { to: "/", label: "Ana Sayfa", icon: "home", end: true },
  { to: "/menu", label: "Menü", icon: "menu" },
  { to: "/kase", label: "Kaseni Yap", icon: "bowl" },
];

export default function Layout() {
  const { pathname, hash } = useLocation();
  const table = useTable();

  // Sayfa değişince en üste dön; #bölüm bağlantılarında o bölüme kaydır.
  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <div className={`app ${pathname === "/kase" ? "app-builder" : ""}`}>
      <header className="topbar">
        <Link to="/" className="brand">
          <img src="/favicon.svg" alt="" width="30" height="30" />
          <span>{business.name}</span>
        </Link>
        {table && <span className="table-badge">Masa {table}</span>}
      </header>

      <main className="page">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Ana menü">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={item.to === "/kase" ? "nav-primary" : undefined}>
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
