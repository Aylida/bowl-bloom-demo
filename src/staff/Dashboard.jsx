import { useState } from "react";
import StaffIcon from "./StaffIcon";
import { useOrders } from "./OrdersContext";
import { dayKey, dayLabel, shiftDay } from "./orderDates";
import { dashboardHours, ordersInRange, popularProducts } from "./analytics";
import ReportChart from "./ReportChart";
const popularCategories = [["all", "Tümü"], ["base", "Tabanlar"], ["protein", "Proteinler"], ["extras", "Toppingler"], ["sauces", "Soslar"], ["mezes", "Mezeler"], ["garnish", "Garnitürler"], ["drinks", "İçecekler"]];
const stats = [["bell", "Toplam Sipariş"], ["hourglass", "Hazırlanıyor"], ["check", "Hazır"], ["box", "Tamamlanan"]];
export default function Dashboard() {
  const { orders } = useOrders();
  const [period, setPeriod] = useState("today");
  const [category, setCategory] = useState("all");
  const day = shiftDay(dayKey(), period === "yesterday" ? -1 : 0);
  const selected = ordersInRange(orders, day, day);
  const totals = [selected.length, ...["preparing", "ready", "delivered"].map(status => selected.filter(order => order.status === status).length)];
  const popular = popularProducts(selected, category);
  const hours = dashboardHours(selected);
  return <>
    <header className="staff-page-header"><div><h1>Genel Bakış</h1><p>Günün operasyon özeti ve performans bilgileri.</p></div><div className="staff-date-select"><StaffIcon name="calendar"/><select aria-label="Gösterilecek tarih" value={period} onChange={event => setPeriod(event.target.value)}><option value="today">Bugün, {dayLabel(dayKey())}</option><option value="yesterday">Dün, {dayLabel(shiftDay(dayKey(), -1))}</option></select></div></header>
    <div className="staff-stats" aria-live="polite">{stats.map(([icon, label], i) => <article className={`staff-stat staff-surface${i === 0 ? " staff-stat-primary" : ""}`} key={label}><StaffIcon name={icon}/><h2>{label}</h2><strong>{totals[i]}</strong></article>)}</div>
    <div className="staff-dashboard-bottom dashboard-refined">
      <section className="staff-surface staff-chart"><h2>Saatlik Sipariş Trendi</h2>{hours.length ? <ReportChart title="Saatlik sipariş sayıları" data={hours} showData={false} compact/> : <p className="dashboard-empty">Henüz veri yok</p>}</section>
      <section className="staff-surface staff-popular"><header className="dashboard-popular-header"><h2>En Çok Tercih Edilen Malzemeler</h2><select aria-label="En çok tercih edilen ürün kategorisi" value={category} onChange={event => setCategory(event.target.value)}>{popularCategories.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></header><ul aria-live="polite">{popular.map(item => <li key={`${item.category}:${item.id || item.name}`}><span className="staff-popular-image"><img src={item.photo?.plate || item.photo?.pan || item.thumb || item.image} alt=""/></span><div><h3>{item.name}</h3><p>{item.category === "drinks" ? `${item.count} adet · ${item.orderCount} sipariş` : `${item.count} siparişte tercih edildi`}</p></div></li>)}</ul>{popular.length === 0 && <p>Henüz veri yok</p>}</section>
    </div><p className="staff-demo-note">Örnek sipariş kayıtlarından hesaplanır. Malzemeler sipariş başına bir kez, içecekler ürün adedine göre sayılır. İptal edilen siparişler sıralamaya alınmaz.</p>
  </>;
}
