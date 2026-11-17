import { useEffect, useRef, useState } from "react";
import { BowlFilters } from "../components/bowl/PhotoBowl";
import StaffIcon from "./StaffIcon";
import OrderBowl from "./OrderBowl";
import { useOrders } from "./OrdersContext";
import { itemPrice, orderTotal, resolveBowl, statuses, productName } from "./orderData";
import "./orders.css";
const money = n => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);
function dateLabel(offset) {
  const date = new Date(`${new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" }).format(date);
}
function Ingredients({ selection }) {
  const bowl = resolveBowl(selection);
  const rows = [["Taban", bowl.base?.name], ["Protein", bowl.protein?.name], ["Mezeler", bowl.mezes.map(i => i.name).join(", ")], ["Ekstralar", bowl.extras.map(i => i.name).join(", ")], ["Sos", bowl.sauces.map(i => i.name).join(", ")], ["Garnitür", bowl.garnish.map(i => i.name).join(", ")]];
  return <dl className="staff-order-ingredients">{rows.map(([label, value]) => <div key={label}><dt>{label}:</dt><dd>{value || "Seçilmedi"}</dd></div>)}</dl>;
}
function OrderCard({ order }) {
  const { advance } = useOrders();
  const status = statuses.find(item => item.id === order.status);
  return <article className="staff-order-card staff-surface" aria-labelledby={`order-${order.id}`}>
    <div className="staff-order-meta"><span className={`staff-status staff-status-${order.status}`}>{status.label}</span><h2 id={`order-${order.id}`}>#B{order.id}</h2><time><StaffIcon name="clock" />{order.time}</time></div>
    <h3 className="staff-order-table"><StaffIcon name="table" />Masa {order.table}</h3>
    <ul className="staff-order-products">{order.items.map((item, index) => <li key={index}>
      <div className="staff-order-product">
        {item.type === "bowl" ? <OrderBowl selection={item.selection} name={productName(item)} /> : <img className="staff-order-drink" src={item.image} alt="" />}
        <div className="staff-order-product-details"><h4>{productName(item)}</h4><span className="staff-order-quantity">{item.quantity} Adet</span>{item.type === "bowl" && <Ingredients selection={item.selection} />}</div>
      </div>
      <div className="staff-order-item-price">{item.quantity > 1 && <small>{item.quantity} × {money(itemPrice(item))}</small>}<strong>{money(itemPrice(item) * item.quantity)}</strong></div>
    </li>)}</ul>
    <div className="staff-order-total"><span>Toplam</span><strong>{money(orderTotal(order))}</strong></div>
    <div className="staff-order-note"><StaffIcon name="note" /><p><strong>Not:</strong> {order.note || "Özel not yok."}</p></div>
    {status.action ? <button className="staff-order-advance" onClick={() => advance(order.id)}>{status.action}</button> : <div className="staff-order-complete"><StaffIcon name="check" />Teslim edildi</div>}
  </article>;
}
function CompactOrder({ order, onOpen }) {
  const { advance } = useOrders();
  const status = statuses.find(item => item.id === order.status);
  const lead = order.items.find(item => item.type === "bowl") || order.items[0];
  const bowl = lead.type === "bowl" ? resolveBowl(lead.selection) : null;
  const summary = bowl ? [bowl.base?.name, bowl.protein?.name, ...bowl.extras.map(item => item.name), ...bowl.sauces.map(item => item.name)].filter(Boolean).join(", ") : `${lead.quantity} adet ${productName(lead)}`;
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return <article className="staff-order-row staff-surface" onClick={() => onOpen(order.id)}>
    <button className="staff-order-open" onClick={() => onOpen(order.id)} aria-label={`Masa ${order.table}, #B${order.id} sipariş detaylarını aç`}>
      <span className="staff-row-table">Masa<strong>{order.table}</strong></span>
      <span className="staff-row-code"><strong>#B{order.id}</strong><span>{order.period === "today" ? "Bugün" : "Dün"}, {order.time}</span></span>
      <span className="staff-row-visual">{bowl ? <OrderBowl selection={lead.selection} name={productName(lead)} /> : <img className="staff-order-drink" src={lead.image} alt="" />}</span>
      <span className="staff-row-description"><strong>{productName(lead)}</strong><span className="staff-row-summary">{summary}</span><small>{totalQuantity} adet{order.items.length > 1 ? ` · ${order.items.length} ürün çeşidi` : ""}</small></span>
      <strong className="staff-row-price">{money(orderTotal(order))}</strong>
    </button>
    {status.action ? <button className="staff-order-advance" onClick={event => { event.stopPropagation(); advance(order.id); }}>{order.status === "new" ? "Hazırlamaya Al" : status.action}</button> : <span className="staff-order-complete"><StaffIcon name="check" />Teslim Edildi</span>}
  </article>;
}

function OrderModal({ order, onClose }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { dialog.close(); document.body.style.overflow = previousOverflow; };
  }, []);
  return <dialog ref={dialogRef} className="staff-order-dialog" aria-labelledby="staff-order-dialog-title" onCancel={onClose} onClick={event => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }}>
    <header className="staff-order-dialog-header"><h2 id="staff-order-dialog-title">Sipariş Detayı</h2><button type="button" onClick={onClose} aria-label="Sipariş detayını kapat" autoFocus>×</button></header>
    <OrderCard order={order} />
  </dialog>;
}

export default function Orders() {
  const { orders, unreadIds, markRead, addExample } = useOrders();
  const [period, setPeriod] = useState("today");
  const [filter, setFilter] = useState("new");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const selectedOrder = orders.find(order => order.id === selectedId);
  const dayOrders = orders.filter(order => order.period === period);
  const visible = dayOrders.filter(order => order.status === filter);
  const notifications = orders.filter(order => unreadIds.includes(order.id));
  return <div className="staff-orders">
    <header className="staff-page-header"><div><h1>Sipariş Yönetimi</h1><p>Gelen siparişleri takip edin ve durumlarını güncelleyin.</p></div><div className="staff-orders-tools">
      <div className="staff-notifications"><button className="staff-notification-button" aria-label={`Yeni sipariş bildirimleri, ${unreadIds.length} okunmamış`} aria-expanded={notificationsOpen} aria-controls="staff-notification-panel" onClick={() => setNotificationsOpen(value => !value)}><StaffIcon name="notification" />{unreadIds.length > 0 && <span>{unreadIds.length}</span>}</button>
      {notificationsOpen && <section className="staff-notification-panel staff-surface" id="staff-notification-panel" aria-label="Yeni sipariş bildirimleri"><h2>Yeni siparişler</h2>{notifications.length ? <><ul>{notifications.map(order => <li key={order.id}><button onClick={() => { setPeriod("today"); setFilter("new"); setNotificationsOpen(false); }}>#B{order.id} · Masa {order.table}<small>{order.time} · {money(orderTotal(order))}</small></button></li>)}</ul><button className="staff-mark-read" onClick={markRead}>Tümünü okundu işaretle</button></> : <p>Okunmamış bildirim yok.</p>}</section>}
      </div>
      <div className="staff-date-select"><StaffIcon name="calendar" /><select aria-label="Sipariş tarihi" value={period} onChange={event => setPeriod(event.target.value)}><option value="today">Bugün, {dateLabel(0)}</option><option value="yesterday">Dün, {dateLabel(-1)}</option></select></div>
    </div></header>
    <div className="staff-order-filters" role="group" aria-label="Sipariş durumu filtreleri">{statuses.map(status => <button key={status.id} aria-pressed={filter === status.id} onClick={() => setFilter(status.id)}>{status.label} <span>({dayOrders.filter(order => order.status === status.id).length})</span></button>)}</div>
    <div className="staff-orders-summary" aria-live="polite">{statuses.find(status => status.id === filter).label}: {visible.length} sipariş</div>
    <div className="staff-orders-grid">{visible.map(order => <CompactOrder key={order.id} order={order} onOpen={setSelectedId} />)}</div>
    {visible.length === 0 && <div className="staff-orders-empty staff-surface"><StaffIcon name="orders" /><h2>Bu durumda sipariş yok</h2><p>Başka bir durum veya tarih seçebilirsiniz.</p></div>}
    <footer className="staff-orders-demo"><p>Örnek veriler · Değişiklikler yalnızca bu önizlemede tutulur.</p><button onClick={() => { addExample(); setPeriod("today"); setFilter("new"); setMessage("Yeni örnek sipariş eklendi."); }}>+ Örnek sipariş ekle</button><span role="status">{message}</span></footer>
    {selectedOrder && <OrderModal order={selectedOrder} onClose={() => setSelectedId(null)} />}
    <BowlFilters />
  </div>;
}
