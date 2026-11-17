import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import MenuRoute from "./MenuRoute";
import "./styles.css";

// Sayfalar: /  → web sitesi,  /menu → menü (QR menüyle aynı görünüm)
const isMenu = window.location.pathname.replace(/\/+$/, "") === "/menu";

createRoot(document.getElementById("root")).render(
  <StrictMode>{isMenu ? <MenuRoute /> : <App />}</StrictMode>
);
