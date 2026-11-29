import React from "react";
import BakeryBuilderEmbed from "./pages/BakeryBuilderEmbed";
import BakeryBuilderPage from "./pages/BakeryBuilderPage";

export default function App() {
  const isEmbed = new URLSearchParams(window.location.search).get("view") === "embed";
  return isEmbed ? <BakeryBuilderEmbed /> : <BakeryBuilderPage />;
}
