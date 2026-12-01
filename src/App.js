import React from "react";
import BowlBuilderEmbed from "./pages/BowlBuilderEmbed";
import BowlBuilderPage from "./pages/BowlBuilderPage";

export default function App() {
  const isEmbed = new URLSearchParams(window.location.search).get("view") === "embed";
  return isEmbed ? <BowlBuilderEmbed /> : <BowlBuilderPage />;
}
