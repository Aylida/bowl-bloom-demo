import { useState } from "react";
import { useOrders } from "./OrdersContext";
import { dailySales, formatMoney, hourlyCounts, ordersInRange, percentageChange, periodRange, salesMetrics } from "./analytics";
import { dayKey, dayLabel } from "./orderDates";
import StaffIcon from "./StaffIcon";
import ReportChart from "./ReportChart";
import "./reports.css";
function Change({ current, previous }) {
  const percent = percentageChange(current, previous);
  return <span className={`report-change${percent > 0 ? " is-up" : percent < 0 ? " is-down" : ""}`}>{percent === null ? "Karşılaştırma için yeterli veri yok" : `${percent > 0 ? "+" : ""}${percent.toLocaleString("tr-TR", { maximumFractionDigits: 1 })}% önceki döneme göre`}</span>;
}
function Distribution({ entries, total, label }) {
  return <ul className="report-distribution" aria-label={label}>{entries.map(([name, count]) => <li key={name}><div><span>{name}</span><strong>{count} sipariş</strong></div><div className="report-meter"><span style={{ width: `${total ? count / total * 100 : 0}%` }}/></div></li>)}</ul>;
}
export default function Reports() {
  const { orders } = useOrders();
  const [period, setPeriod] = useState("day");
  const [start, setStart] = useState(dayKey());
  const [end, setEnd] = useState(dayKey());
  const range = periodRange(period, start, end);
  const selected = range ? ordersInRange(orders, range.start, range.end) : [];
  const previous = range ? ordersInRange(orders, range.previousStart, range.previousEnd) : [];
  const metrics = salesMetrics(selected), old = salesMetrics(previous);
  const tables = new Map();
  selected.forEach(order => tables.set(order.table, (tables.get(order.table) || 0) + 1));
  const cards = [
    ["bell", "Toplam Ciro", metrics.revenue === null ? "Veri yok" : formatMoney(metrics.revenue), metrics.revenue, old.revenue],
    ["orders", "Toplam Sipariş", metrics.total, metrics.total, old.total],
    ["reports", "Ortalama Sepet Tutarı", metrics.average === null ? "Veri yok" : formatMoney(metrics.average), metrics.average, old.average],
    ["box", "Satılan Ürün", metrics.units, metrics.units, old.units],
  ];
  return <div className="staff-reports">
    <header className="staff-page-header"><div><h1>Raporlar</h1><p>Satış performansı ve mutfak operasyonlarına genel bakış.</p></div></header>
    <div className="report-filters" role="group" aria-label="Rapor dönemi">{[["day", "Günlük"], ["week", "Haftalık"], ["month", "Aylık"], ["custom", "Özel Tarih"]].map(([id, label]) => <button key={id} aria-pressed={period === id} onClick={() => setPeriod(id)}>{label}</button>)}</div>
    {period === "custom" && <div className="report-custom-dates"><label>Başlangıç<input type="date" value={start} onChange={event => setStart(event.target.value)}/></label><label>Bitiş<input type="date" value={end} onChange={event => setEnd(event.target.value)}/></label></div>}
    {!range ? <p role="alert" className="report-validation">Geçerli bir başlangıç ve bitiş tarihi seçin. En fazla 366 günlük aralık desteklenir.</p> : <>
      <p className="report-period">{dayLabel(range.start)} – {dayLabel(range.end)} · {range.start.slice(0, 4)}{period === "week" ? " · Son 7 gün" : period === "month" ? " · Son 30 gün" : ""}<span>Önceki dönem: {range.previousStart} – {range.previousEnd}</span></p>
      <section aria-labelledby="sales-report-title"><h2 className="report-section-title" id="sales-report-title">Satış ve Ciro Raporu</h2>
        <div className="staff-stats" aria-live="polite">{cards.map(([icon, label, value, current, before], i) => <article key={label} className={`staff-surface staff-stat report-stat${i === 0 ? " staff-stat-primary" : ""}`}><StaffIcon name={icon}/><h3>{label}</h3><strong>{value}</strong><Change current={current} previous={before}/></article>)}</div>
        <p className="report-method">Ciro ve satılan ürünler teslim edilmiş siparişlerden; ortalama sepet, fiyatı kayıtlı teslim edilmiş siparişlerden hesaplanır. İptaller ve henüz teslim edilmeyenler satışa dahil değildir.</p>
        {metrics.unpriced > 0 && <p className="report-validation">{metrics.unpriced} teslim edilmiş siparişin fiyat bilgisi eksik; ciro ve sepet ortalamasına dahil edilmedi.</p>}
        {old.unpriced > 0 && <p className="report-validation">Önceki dönemde {old.unpriced} teslimatın fiyatı eksik; karşılaştırma yalnızca fiyatı kayıtlı siparişleri kapsar.</p>}
        <section className="staff-surface report-surface"><div className="report-chart-header"><h3>Günlük Satışlar</h3><span>{metrics.pricedCount} fiyatı kayıtlı teslimat</span></div><ReportChart line title="Günlük satış cirosu" data={dailySales(selected, range)} formatLabel={dayLabel} formatValue={formatMoney}/>{selected.length === 0 && <p className="staff-demo-note">Seçili dönemde sipariş kaydı yok.</p>}</section>
      </section>
      <section aria-labelledby="operations-report-title"><h2 className="report-section-title" id="operations-report-title">Sipariş ve Operasyon Raporu</h2>
        <div className="staff-stats report-operations" aria-live="polite">{[["Toplam Sipariş", selected.length], ["Tamamlanan", selected.filter(order => order.status === "delivered").length], ["İptal Edilen", selected.filter(order => order.status === "cancelled").length]].map(([label, value]) => <article className="staff-surface staff-stat report-stat" key={label}><h3>{label}</h3><strong>{value}</strong></article>)}</div>
        <p className="report-method">Siparişler İstanbul saatine ve oluşturulma tarihine göre gruplanır.</p>
        <section className="staff-surface report-surface"><h3>En Yoğun Sipariş Saatleri</h3><ReportChart title="Saatlere göre sipariş dağılımı" data={hourlyCounts(selected)}/></section>
        <div className="report-distribution-grid"><section className="staff-surface report-surface"><h3>Masa Bazında Sipariş Dağılımı</h3><Distribution label="Masa dağılımı" total={selected.length} entries={[...tables].sort((a, b) => a[0] - b[0]).map(([table, count]) => [`Masa ${table}`, count])}/>{!tables.size && <p>Bu dönemde sipariş yok.</p>}</section></div>
      </section>
    </>}
    <p className="staff-demo-note">Örnek çalışma alanı · Tüm hesaplamalar Siparişler sayfasıyla aynı kayıtlardan yapılır. Önceki dönemin değeri sıfırsa, artış yüzdesi üretilmez.</p>
  </div>;
}
