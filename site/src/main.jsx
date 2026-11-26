import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Sayfalar: /  → web sitesi,  /menu → menü (QR menüyle aynı görünüm)
// Her sayfa yalnızca kendi kodunu ve stilini yükler; böylece menünün stilleri
// (ör. .brand, .card) sitenin aynı adlı sınıflarıyla çakışmaz.
const isMenu = window.location.pathname.replace(/\/+$/, "") === `${import.meta.env.BASE_URL}menu`;
const root = createRoot(document.getElementById("root"));

if (isMenu) {
  import("./MenuRoute").then(({ default: MenuRoute }) => root.render(<StrictMode><MenuRoute /></StrictMode>));
} else {
  Promise.all([import("./App"), import("./styles.css")]).then(([{ default: App }]) => root.render(<StrictMode><App /></StrictMode>));
}
