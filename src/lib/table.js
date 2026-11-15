import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const KEY = "yesil-kase-masa";

function read() {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

// Masadaki QR "?masa=5" ile açılır. Numara oturum boyunca hatırlanır,
// böylece müşteri sayfalar arasında gezerken masası kaybolmaz.
export function useTable() {
  const [params] = useSearchParams();
  const fromUrl = params.get("masa");
  const [table, setTable] = useState(() => (fromUrl && /^\d{1,3}$/.test(fromUrl) ? fromUrl : read()));

  useEffect(() => {
    if (fromUrl && /^\d{1,3}$/.test(fromUrl)) {
      setTable(fromUrl);
      try {
        sessionStorage.setItem(KEY, fromUrl);
      } catch {
        /* gizli sekme vb. */
      }
    }
  }, [fromUrl]);

  return table;
}
