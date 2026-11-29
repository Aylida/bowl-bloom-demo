import { useState } from "react";
import { resolveBakeryPreset } from "../data/bakeryPresets";

// ?preset=<id> adresinden hazır kutuyu bir kez çözer.
export default function usePresetRequest() {
  const [request] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("preset");
    return id ? resolveBakeryPreset(id) : null;
  });
  return request;
}
