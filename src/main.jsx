import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Builder from "./pages/Builder";
import QrCard from "./pages/QrCard";
import "./styles.css";

function NotFound() {
  return (
    <div className="builder-empty">
      <h1>Sayfa bulunamadı</h1>
      <Link className="button" to="/">
        Ana sayfaya dön
      </Link>
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<Menu />} />
          <Route path="kase" element={<Builder />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="qr" element={<QrCard />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
