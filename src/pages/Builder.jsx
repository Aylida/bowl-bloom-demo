import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { builderUrl } from "../lib/links";

// Bowl builder ayrı bir proje (Desktop\bowl-builder). Buraya gömme moduyla (?view=embed) eklenir.
export default function Builder() {
  const [params] = useSearchParams();
  const src = builderUrl({ preset: params.get("preset") || undefined });
  const [loaded, setLoaded] = useState(false);

  if (!src) {
    return (
      <div className="builder-empty">
        <h1>Kase oluşturucu yakında</h1>
        <p>Bu bölüm henüz bağlanmadı.</p>
      </div>
    );
  }

  return (
    <div className="builder">
      {!loaded && (
        <div className="builder-loading" role="status">
          <span className="spinner" aria-hidden="true" />
          Kase oluşturucu açılıyor…
        </div>
      )}
      <iframe
        key={src}
        src={src}
        title="Kendi kaseni oluştur"
        onLoad={() => setLoaded(true)}
        allow="clipboard-write"
      />
    </div>
  );
}
