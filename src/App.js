import React, { Suspense, lazy } from "react";
import { LangProvider } from "./lib/i18n";
import BakeryBuilderEmbed from "./pages/BakeryBuilderEmbed";
import BakeryBuilderPage from "./pages/BakeryBuilderPage";
import Loader from "./pages/Loader";

// /admin: restoranın fiyat ve stok paneli (ayrı paket, müşteri sayfasını büyütmez).
const AdminPage = lazy(() => import("./pages/AdminPage"));

export default function App() {
  if (window.location.pathname.replace(/\/+$/, "") === "/admin") {
    return <Suspense fallback={null}><AdminPage /></Suspense>;
  }
  const isEmbed = new URLSearchParams(window.location.search).get("view") === "embed";
  return (
    <LangProvider>
      <Loader>{isEmbed ? <BakeryBuilderEmbed /> : <BakeryBuilderPage />}</Loader>
    </LangProvider>
  );
}
