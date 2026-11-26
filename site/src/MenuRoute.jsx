import { useEffect } from "react";
import MenuPage from "@app/menu-ui/MenuPage";
import { business, menu } from "@app/business";
// QR uygulamasının temel stilleri (sıfırlama, logo bağlantısı vb.): menü orada nasıl görünüyorsa burada da öyle.
import "@app/styles.css";

// /menu — QR menüdeki menü sayfasının birebir aynısı (kökteki src/menu-ui/MenuPage.jsx).
// Yalnızca görüntüleme: sepet ve bowl oluşturucu bu sitede yok; logo sitenin ana sayfasına döner.
export default function MenuRoute() {
  useEffect(() => {
    document.title = "Menü · Bowl Bloom";
    document.body.style.background = business.theme.paper;
  }, []);
  return <MenuPage business={business} menu={menu} homeHref={import.meta.env.BASE_URL} />;
}
