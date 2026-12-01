import { useState } from "react";
import { resolveBakeryPreset } from "../data/bakeryPresets";
import { decodeBox } from "../lib/shareBox";

// Adresten bir kez okunur: ?kutu=<kod> (paylaşılan kutu) ya da ?preset=<id> (hazır kutu).
// Sonuç: { ok, preset: { boxId, ribbonId, entries: [{ productId, sauces }], shared, missing } } ya da { ok: false }.
export default function usePresetRequest() {
  const [request] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("kutu");
    if (code) {
      const box = decodeBox(code);
      return box ? { ok: true, preset: { ...box, shared: true } } : { ok: false, issues: ["Paylaşılan kutu okunamadı."] };
    }
    const id = params.get("preset");
    if (!id) return null;
    const result = resolveBakeryPreset(id);
    if (!result.ok) return result;
    return { ok: true, preset: { ...result.preset, entries: result.preset.items.map((productId) => ({ productId, sauces: [] })) } };
  });
  return request;
}
