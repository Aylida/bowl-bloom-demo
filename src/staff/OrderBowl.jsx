import PhotoBowl from "../components/bowl/PhotoBowl";
import { resolveBowl } from "./orderData";

// Müşterinin bowl oluşturucusuyla aynı katmanlar ve aynı malzeme verileri.
export default function OrderBowl({ selection, name }) {
  return <PhotoBowl sel={resolveBowl(selection)} label={`${name}: seçilen malzemelerin bowl görünümü`} className="staff-order-bowl" />;
}
