import { useEffect } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { DemoSessionProvider, GuestOnly, RequireDemoSession } from "./DemoSession";
import StaffLogin from "./StaffLogin";
import Sidebar from "./Sidebar";
import Dashboard from "./Dashboard";
import Reports from "./Reports";
import Orders from "./Orders";
import Stock from "./Stock";
import { OrdersProvider } from "./OrdersContext";
import "./staff-panel.css";

function StaffLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    const names = { "/personel/genel-bakis": "Genel Bakış", "/personel/siparisler": "Siparişler", "/personel/stok": "Stok Yönetimi", "/personel/raporlar": "Raporlar" };
    document.title = `${names[pathname] || "Personel Paneli"} · Bowl Bloom`;
  }, [pathname]);
  return <div className="staff-panel"><Sidebar /><main className="staff-panel-content" id="staff-content"><Outlet /></main></div>;
}

function PreviewPage({ title, description }) {
  return <><header className="staff-page-header"><div><h1>{title}</h1><p>{description}</p></div></header><section className="staff-surface staff-placeholder"><span className="staff-demo-label">Örnek çalışma alanı</span><h2>{title}</h2><p>Bu bölümün içeriği henüz hazırlanmadı. Genel Bakış sayfasındaki örnek operasyon verilerini inceleyebilirsiniz.</p></section></>;
}

export default function StaffApp() {
  return <BrowserRouter><DemoSessionProvider><OrdersProvider><Routes>
    <Route path="/personel/giris" element={<GuestOnly><StaffLogin /></GuestOnly>} />
    <Route element={<RequireDemoSession />}>
    <Route path="/personel" element={<StaffLayout />}>
      <Route index element={<Navigate to="genel-bakis" replace />} />
      <Route path="genel-bakis" element={<Dashboard />} />
      <Route path="dashboard" element={<Navigate to="/personel/genel-bakis" replace />} />
      <Route path="siparisler" element={<Orders />} />
      <Route path="stok" element={<Stock />} />
      <Route path="raporlar" element={<Reports />} />
      <Route path="*" element={<PreviewPage title="Sayfa bulunamadı" description="Soldaki menüden bir bölüm seçebilirsiniz." />} />
    </Route>
    </Route>
  </Routes></OrdersProvider></DemoSessionProvider></BrowserRouter>;
}
