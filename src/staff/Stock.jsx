import { useEffect, useRef, useState } from "react";
import { addProduct, available, categories, stockStates, updateProduct, useInventory } from "../inventory/store";
import "./stock.css";
function ProductModal({ product, onClose }) {
  const ref = useRef(null);
  const [error, setError] = useState("");
  useEffect(() => { const dialog = ref.current; const overflow = document.body.style.overflow; dialog.showModal(); document.body.style.overflow = "hidden"; return () => { dialog.close(); document.body.style.overflow = overflow; }; }, []);
  const submit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = data.get("name").trim(), thumb = data.get("thumb").trim(), price = Number(data.get("price"));
    if (!name || !Number.isFinite(price) || price < 0) { setError("Geçerli bir ürün adı ve sıfır veya üzeri fiyat girin."); return; }
    if (thumb && !/^\/(?!\/)[^\s]+$|^https:\/\/[^\s]+$/.test(thumb)) { setError("Görsel için /assets/ ile başlayan dosya yolu veya HTTPS adresi kullanın."); return; }
    const value = { name, price, thumb: thumb || undefined, stock: data.get("stock"), active: data.get("active") === "on" };
    if (product) updateProduct(product.id, value);
    else {
      const category = data.get("category");
      if (category !== "drinks" && !thumb) { setError("Yeni bowl malzemesi için görsel yolu gereklidir. Şeffaf ürün görseli kullanın."); return; }
      addProduct({ ...value, category });
    }
    onClose();
  };
  return <dialog className="stock-dialog" ref={ref} aria-labelledby="stock-dialog-title" onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) { const r = ref.current.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose(); } }}>
    <header><h2 id="stock-dialog-title">{product ? "Malzemeyi Düzenle" : "Yeni Malzeme"}</h2><button type="button" aria-label="Kapat" onClick={onClose}>×</button></header>
    <form onSubmit={submit}><label>Ürün adı<input name="name" defaultValue={product?.name} required maxLength={100} autoFocus /></label>
      <label>Kategori<select name="category" defaultValue={product?.category || "extras"} disabled={Boolean(product)}>{categories.map(c => <option value={c.id} key={c.id}>{c.singular}</option>)}</select></label>
      <label>Fiyat (₺)<input name="price" type="number" min="0" step="0.01" required defaultValue={product?.price ?? 0} /></label>
      <label>Görsel yolu<input name="thumb" placeholder="/assets/… veya https://…" defaultValue={product?.thumb || ""} /></label>
      <label>Stok durumu<select name="stock" defaultValue={product?.stock || "Yeterli"}>{stockStates.map(s => <option key={s}>{s}</option>)}</select></label>
      <label className="stock-checkbox"><input name="active" type="checkbox" defaultChecked={product?.active !== false} />Müşteriye açık</label>
      {error && <p className="stock-error" role="alert">{error}</p>}<button className="stock-primary" type="submit">{product ? "Değişiklikleri Kaydet" : "Malzemeyi Ekle"}</button>
    </form>
  </dialog>;
}
export default function Stock() {
  const { products, error } = useInventory();
  const [category, setCategory] = useState("all");
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [page, setPage] = useState(1);
  const visible = products.filter(item => category === "all" || item.category === category);
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const pageItems = visible.slice(start, start + pageSize);
  useEffect(() => { setPage(previous => Math.min(previous, pageCount)); }, [pageCount]);
  return <div className="stock-page"><header className="staff-page-header"><div><h1>Stok Yönetimi</h1><p>Malzemelerin stok durumlarını takip edin ve güncelleyin.</p></div><button className="stock-primary" onClick={() => setAdding(true)}><span aria-hidden="true">＋</span> Yeni Malzeme</button></header>
    <div className="stock-filters" role="group" aria-label="Malzeme kategorileri">{[{ id: "all", label: "Tümü" }, ...categories].map(c => <button key={c.id} aria-pressed={category === c.id} onClick={() => { setCategory(c.id); setPage(1); }}>{c.label}</button>)}</div>
    {error && <p role="alert" className="stock-error">{error}</p>}
    <div className="staff-surface stock-table-wrap">
      <p className="stock-product-range" aria-live="polite" aria-atomic="true">{visible.length ? `${start + 1}–${Math.min(start + pageSize, visible.length)}` : "0–0"} / {visible.length} ürün</p>
      <table className="stock-table"><thead><tr><th>Malzeme</th><th>Kategori</th><th>Stok Durumu</th><th>Durum</th><th><span className="stock-sr-only">Düzenle</span></th></tr></thead><tbody>{pageItems.map(item => <tr key={item.id}>
      <td><button className="stock-product" onClick={() => setEditing(item)}>{item.thumb ? <img src={item.photo?.plate || item.thumb} alt="" loading="lazy" /> : <span className="stock-no-image" aria-hidden="true">◇</span>}<strong>{item.name}</strong></button></td>
      <td>{categories.find(c => c.id === item.category).singular}</td>
      <td><select className={`stock-status stock-status-${stockStates.indexOf(item.stock)}`} aria-label={`${item.name} stok durumu`} value={item.stock} onChange={event => updateProduct(item.id, { stock: event.target.value })}>{stockStates.map(s => <option key={s}>{s}</option>)}</select></td>
      <td><button role="switch" aria-checked={item.active} aria-label={`${item.name} aktif`} className="stock-switch" onClick={() => updateProduct(item.id, { active: !item.active })}><span /></button><span className="stock-sr-only">{available(item) ? "Satışa açık" : "Tükendi"}</span></td>
      <td><button className="stock-edit" aria-label={`${item.name} düzenle`} onClick={() => setEditing(item)}>Düzenle</button></td>
    </tr>)}</tbody></table>{visible.length === 0 && <p className="stock-empty">Bu kategoride malzeme bulunmuyor.</p>}</div>
    <div className="stock-pagination">
      <nav aria-label="Stok sayfaları">
        <button type="button" aria-label="Önceki sayfa" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></button>
        <span aria-current="page" aria-label={`Sayfa ${currentPage}, toplam ${pageCount} sayfa`}>{currentPage}</span>
        <button type="button" aria-label="Sonraki sayfa" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg></button>
      </nav>
    </div>
    <p className="stock-demo">Demo stok bilgileri bu tarayıcıda saklanır.</p>
    {(adding || editing) && <ProductModal product={editing} onClose={() => { setAdding(false); setEditing(null); }} />}
  </div>;
}
