import React from "react";
import { LangProvider } from "./lib/i18n";
import BakeryBuilderEmbed from "./pages/BakeryBuilderEmbed";
import BakeryBuilderPage from "./pages/BakeryBuilderPage";
import Loader from "./pages/Loader";

export default function App() {
  const isEmbed = new URLSearchParams(window.location.search).get("view") === "embed";
  return (
    <LangProvider>
      <Loader>{isEmbed ? <BakeryBuilderEmbed /> : <BakeryBuilderPage />}</Loader>
    </LangProvider>
  );
}
