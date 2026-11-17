import { NavLink, Link, useNavigate } from "react-router-dom";
import { useDemoSession } from "./DemoSession";
import StaffIcon from "./StaffIcon";
import { useOrders } from "./OrdersContext";

const links = [
  ["/personel/genel-bakis", "home", "Genel Bakış"],
  ["/personel/siparisler", "orders", "Siparişler"],
  ["/personel/stok", "stock", "Stok Yönetimi"],
  ["/personel/raporlar", "reports", "Raporlar"],
];

export default function Sidebar() {
  const { logout } = useDemoSession();
  const navigate = useNavigate();
  const { orders } = useOrders();
  const newCount = orders.filter(order => order.period === "today" && order.status === "new").length;
  return <aside className="staff-sidebar">
    <Link className="staff-sidebar-brand" to="/personel/genel-bakis" aria-label="Bowl Bloom genel bakış">
      <StaffIcon name="leaf" />
      <strong>Bowl Bloom</strong><span>Personel Paneli</span>
    </Link>
    <nav aria-label="Personel menüsü" className="staff-sidebar-nav">
      {links.map(([to, icon, label]) => <NavLink key={to} to={to} className={({ isActive }) => `staff-nav-link${isActive ? " is-active" : ""}`}>
        <StaffIcon name={icon} /><span>{label}</span>{icon === "orders" && newCount > 0 && <b className="staff-order-badge" aria-label={`${newCount} yeni örnek sipariş`}>{newCount}</b>}
      </NavLink>)}
    </nav>
    <div className="staff-sidebar-footer">
      <div className="staff-team-avatar"><StaffIcon name="user" /></div>
      <div className="staff-team"><strong>Mutfak Ekibi</strong><span>Örnek çalışma alanı</span></div>
      <button type="button" className="staff-exit" aria-label="Çıkış Yap" title="Çıkış Yap" onClick={() => { if (logout()) navigate("/personel/giris", { replace: true }); }}><StaffIcon name="logout" /></button>
    </div>
  </aside>;
}
