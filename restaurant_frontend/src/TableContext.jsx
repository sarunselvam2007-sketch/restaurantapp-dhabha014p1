import { createContext, useContext, useState, useRef } from 'react';

const TableContext = createContext();

export function TableProvider({ children }) {
  const [staff, setStaff] = useState([
    { id: 'admin1', password: 'admin123', role: 'Admin', name: 'Owner' },
    { id: 'counter1', password: 'counter123', role: 'Counter', name: 'Counter Staff' },
    { id: 'kitchen1', password: 'kitchen123', role: 'Kitchen', name: 'Kitchen Staff' },
  ]);

  function checkLogin(id, password) {
    return staff.find((s) => s.id === id && s.password === password) || null;
  }
  function addStaff(id, password, role, name) {
    const exists = staff.some((s) => s.id === id);
    if (exists) return false;
    setStaff((prev) => [...prev, { id, password, role, name }]);
    return true;
  }
  function removeStaff(id) {
    setStaff((prev) => prev.filter((s) => s.id !== id));
  }

  const [tables, setTables] = useState([
    { id: 1, number: 1, status: 'Free' },
    { id: 2, number: 2, status: 'Free' },
    { id: 3, number: 3, status: 'Free' },
    { id: 4, number: 4, status: 'Free' },
    { id: 5, number: 5, status: 'Free' },
    { id: 6, number: 6, status: 'Free' },
  ]);

  const [menuItems, setMenuItems] = useState([
    { id: 'C1', name: 'Chicken Fried Rice', price: 210, category: 'Meals', available: true },
    { id: 'C2', name: 'Chicken 65', price: 180, category: 'Chicken', available: true },
    { id: 'C3', name: 'Butter Naan', price: 40, category: 'Rotis', available: true },
    { id: 'C4', name: 'Paneer Tikka', price: 190, category: 'Meals', available: true },
    { id: 'C5', name: 'Veg Noodles', price: 160, category: 'Meals', available: true },
    { id: 'C6', name: 'Boiled Egg Curry', price: 90, category: 'Eggs', available: true },
    { id: 'C7', name: 'Egg Omelette', price: 60, category: 'Eggs', available: true },
    { id: 'C8', name: 'Garam Masala Curry', price: 150, category: 'Masalas', available: true },
    { id: 'C9', name: 'Chapati', price: 20, category: 'Rotis', available: true },
    { id: 'C10', name: 'Coke', price: 50, category: 'Drinks', available: true },
    { id: 'C11', name: 'Fresh Lime Soda', price: 60, category: 'Drinks', available: true },
  ]);

  const [currentOrders, setCurrentOrders] = useState({});
  const [kitchenOrders, setKitchenOrders] = useState([]);
  const [history, setHistory] = useState([]);
  const [takeawayKeys, setTakeawayKeys] = useState([]);
  const orderCounterRef = useRef(1);

  function generateOrderId() {
    const newId = 'ORD' + String(orderCounterRef.current).padStart(3, '0');
    orderCounterRef.current += 1;
    return newId;
  }

  function createTakeawayOrder() {
    const key = 'Takeaway-' + Date.now();
    const orderId = generateOrderId();
    setCurrentOrders((prev) => ({ ...prev, [key]: { orderId, items: [] } }));
    setTakeawayKeys((prev) => [...prev, key]);
    return key;
  }
  function removeTakeawayOrder(key) {
    setTakeawayKeys((prev) => prev.filter((k) => k !== key));
    setCurrentOrders((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  }

  function addTable(number) {
    const exists = tables.some((t) => t.number === number);
    if (exists) return false;
    setTables((prev) => [...prev, { id: Date.now(), number, status: 'Free' }]);
    return true;
  }
  function removeTable(number) {
    setTables((prev) => prev.filter((t) => t.number !== Number(number)));
  }
  function setTableStatus(number, status) {
    setTables((prev) => prev.map((t) => (t.number === Number(number) ? { ...t, status } : t)));
  }

  function addMenuItem(name, price, category) {
    setMenuItems((prev) => [...prev, { id: 'C' + Date.now(), name, price, category, available: true }]);
  }
  function removeMenuItem(id) {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
  }
  function toggleMenuAvailability(id) {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, available: !m.available } : m)));
  }

  function getOrder(key) {
    return currentOrders[key] || { orderId: null, items: [] };
  }
  function addItemToOrder(key, item, qty) {
    setCurrentOrders((prev) => {
      const existingOrder = prev[key] || { orderId: generateOrderId(), items: [] };
      const existingItem = existingOrder.items.find((i) => i.id === item.id);
      let newItems;
      if (existingItem) {
        newItems = existingOrder.items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + qty } : i));
      } else {
        newItems = [...existingOrder.items, { ...item, qty }];
      }
      return { ...prev, [key]: { orderId: existingOrder.orderId, items: newItems } };
    });
  }
  function removeItemFromOrder(key, itemId) {
    setCurrentOrders((prev) => {
      const existingOrder = prev[key];
      if (!existingOrder) return prev;
      const newItems = existingOrder.items.filter((i) => i.id !== itemId);
      return { ...prev, [key]: { ...existingOrder, items: newItems } };
    });
  }
  function clearOrder(key) {
    setCurrentOrders((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
  }

  function sendToKitchenQueue(key, displayLabel) {
    const order = currentOrders[key];
    if (!order || order.items.length === 0) return null;
    const existing = kitchenOrders.find((k) => k.orderId === order.orderId && k.status !== 'Served' && k.status !== 'Cancelled');
    if (existing) {
      setKitchenOrders((prev) => prev.map((k) => (
        k.id === existing.id ? { ...k, items: order.items, table: displayLabel } : k
      )));
      return order.orderId;
    }
    setKitchenOrders((prev) => [...prev, { id: Date.now(), orderId: order.orderId, table: displayLabel, items: order.items, status: 'Preparing' }]);
    return order.orderId;
  }
  function updateKitchenStatus(id, status) {
    setKitchenOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }
  function removeKitchenOrder(id) {
    setKitchenOrders((prev) => prev.filter((o) => o.id !== id));
  }
  function cancelKitchenOrder(orderId) {
    if (!orderId) return;
    setKitchenOrders((prev) => prev.map((k) => (
      k.orderId === orderId && k.status !== 'Served' ? { ...k, status: 'Cancelled' } : k
    )));
  }

  function addHistory(entry) {
    setHistory((prev) => [{ id: Date.now(), time: new Date().toLocaleString(), ...entry }, ...prev]);
  }

  return (
    <TableContext.Provider value={{
      tables, staff, checkLogin, addStaff, removeStaff, addTable, removeTable, setTableStatus,
      menuItems, addMenuItem, removeMenuItem, toggleMenuAvailability,
      getOrder, addItemToOrder, removeItemFromOrder, clearOrder,
      kitchenOrders, sendToKitchenQueue, updateKitchenStatus, removeKitchenOrder, cancelKitchenOrder,
      history, addHistory,
      takeawayKeys, createTakeawayOrder, removeTakeawayOrder,
    }}>
      {children}
    </TableContext.Provider>
  );
}

export function useTables() {
  return useContext(TableContext);
}