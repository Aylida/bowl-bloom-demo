import { createContext, useContext, useState } from "react";
import { initialOrders, itemPrice, makeBowl, statuses } from "./orderData";
const OrdersContext = createContext(null);
export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(initialOrders);
  const [unreadIds, setUnreadIds] = useState([1024, 1025, 1026]);
  const advance = id => {
    setOrders(previous => previous.map(order => {
      const index = statuses.findIndex(status => status.id === order.status);
      return order.id === id && index >= 0 && index < statuses.length - 1 ? { ...order, status: statuses[index + 1].id, statusHistory: [...(order.statusHistory || []), { status: statuses[index + 1].id, at: new Date().toISOString() }] } : order;
    }));
    setUnreadIds(previous => previous.filter(value => value !== id));
  };
  const addExample = () => {
    const id = Math.max(...orders.map(order => order.id)) + 1;
    const time = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }).format(new Date());
    const item = makeBowl(id % 3);
    setOrders(previous => [...previous, { id, time, createdAt: new Date().toISOString(), statusHistory: [], table: id % 8 + 1, status: "new", period: "today", items: [{ ...item, unitPrice: itemPrice(item) }], note: "Yeni örnek sipariş." }]);
    setUnreadIds(previous => [...previous, id]);
  };
  return <OrdersContext.Provider value={{ orders, unreadIds, advance, addExample, markRead: () => setUnreadIds([]) }}>{children}</OrdersContext.Provider>;
}
export const useOrders = () => useContext(OrdersContext);
