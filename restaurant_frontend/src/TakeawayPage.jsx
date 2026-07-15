import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTables } from './TableContext';
import { playBeep } from './beep';
import BackButton from './BackButton';
import { pageStyle, containerStyle, cardStyle, titleStyle, buttonStyle, colors } from './theme';

const thStyle = { textAlign: 'left', padding: '8px', borderBottom: '2px solid ' + colors.border, fontSize: '13px', color: colors.gray };
const tdStyle = { padding: '8px', borderBottom: '1px solid #f5eadd' };

function TakeawayPage() {
  const {
    menuItems, getOrder, addItemToOrder, removeItemFromOrder, addHistory,
    sendToKitchenQueue, cancelKitchenOrder, kitchenOrders,
    takeawayKeys, createTakeawayOrder, removeTakeawayOrder,
  } = useTables();
  const navigate = useNavigate();
  const [quantities, setQuantities] = useState({});
  const [activeKey, setActiveKey] = useState(null);
  const notifiedRef = useRef({});

  useEffect(() => {
    if (!takeawayKeys || takeawayKeys.length === 0) { setActiveKey(null); return; }
    if (!activeKey || !takeawayKeys.includes(activeKey)) setActiveKey(takeawayKeys[takeawayKeys.length - 1]);
  }, [takeawayKeys, activeKey]);

  const order = activeKey ? getOrder(activeKey) : { orderId: null, items: [] };
  const myKitchenOrder = kitchenOrders.find((k) => k.orderId === order.orderId && k.status === 'Ready');

  useEffect(() => {
    if (!activeKey) return;
    if (myKitchenOrder && !notifiedRef.current[activeKey]) { playBeep(); notifiedRef.current[activeKey] = true; }
    if (!myKitchenOrder) notifiedRef.current[activeKey] = false;
  }, [myKitchenOrder, activeKey]);

  function handleNewOrder() {
    const key = createTakeawayOrder();
    setActiveKey(key);
  }

  function getQty(itemId) { return quantities[itemId] || 1; }
  function setQty(itemId, value) { setQuantities({ ...quantities, [itemId]: Number(value) }); }
  function addToCart(item) {
    if (!activeKey || !item.available) return;
    const qty = getQty(item.id);
    if (qty < 1) return;
    addItemToOrder(activeKey, item, qty);
  }
  function deleteFromCart(itemId) { if (activeKey) removeItemFromOrder(activeKey, itemId); }

  const cartTotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = cartTotal * 0.1;
  const grandTotal = cartTotal + tax;

  function sendToKitchen() {
    if (!activeKey) return;
    const orderId = sendToKitchenQueue(activeKey, 'Takeaway (' + order.orderId + ')');
    playBeep();
    alert('Order ' + orderId + ' sent to kitchen (Takeaway)');
  }
  function completeOrder() {
    if (!activeKey) return;
    if (order.items.length > 0) {
      addHistory({ orderId: order.orderId, type: 'Takeaway', table: null, items: order.items, total: grandTotal });
    }
    alert('Takeaway order complete! Grand Total ₹' + grandTotal.toFixed(2));
    removeTakeawayOrder(activeKey);
  }
  function cancelOrder() {
    if (!activeKey) return;
    if (!window.confirm('Cancel this takeaway order?')) return;
    if (order.orderId) cancelKitchenOrder(order.orderId);
    removeTakeawayOrder(activeKey);
  }
  function printBill() { window.print(); }

  const categories = [...new Set(menuItems.map((item) => item.category))];

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <BackButton />
        <h1 style={{ ...titleStyle, textAlign: 'center' }}>🥡 Takeaway Orders</h1>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '20px' }}>
          {(takeawayKeys || []).map((key) => {
            const o = getOrder(key);
            const ready = kitchenOrders.find((k) => k.orderId === o.orderId && k.status === 'Ready');
            return (
              <button
                key={key}
                onClick={() => setActiveKey(key)}
                style={{
                  padding: '8px 16px', borderRadius: '999px', border: '2px solid ' + (key === activeKey ? colors.warning : colors.border),
                  background: key === activeKey ? colors.warning : 'white', color: key === activeKey ? 'white' : colors.dark,
                  fontWeight: 600, cursor: 'pointer', fontSize: '13px',
                }}
              >
                {o.orderId}{ready ? ' 🔔' : ''}
              </button>
            );
          })}
          <button onClick={handleNewOrder} style={buttonStyle(colors.success)}>+ New Order</button>
        </div>

        {!activeKey && (
          <p style={{ textAlign: 'center', color: colors.gray }}>No active takeaway orders. Click "+ New Order" to start one.</p>
        )}

        {activeKey && (
          <>
            <p style={{ textAlign: 'center' }}>
              <span style={{ background: colors.dark, color: 'white', padding: '4px 12px', borderRadius: '999px', fontSize: '13px', fontWeight: 600 }}>{order.orderId}</span>
            </p>

            {myKitchenOrder && (
              <div style={{ background: '#d3f9d8', padding: '12px', borderRadius: '10px', marginBottom: '15px', textAlign: 'center', fontWeight: 600, color: '#2b8a3e' }}>
                🔔 Ready for pickup!
              </div>
            )}

            <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '320px' }}>
                <div style={cardStyle}>
                  <h3 style={titleStyle}>🍴 Food & Drinks</h3>
                  {categories.map((category) => (
                    <div key={category} style={{ marginBottom: '15px' }}>
                      <div style={{ fontWeight: 700, color: colors.primaryDark, marginBottom: '6px' }}>{category}</div>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                          {menuItems.filter((item) => item.category === category).map((item) => (
                            <tr key={item.id} style={{ opacity: item.available ? 1 : 0.45 }}>
                              <td style={tdStyle}>{item.name}{!item.available && <span style={{ color: colors.danger, fontSize: '11px' }}> (Out)</span>}</td>
                              <td style={tdStyle}>₹{item.price}</td>
                              <td style={tdStyle}>
                                <input type="number" min="1" value={getQty(item.id)} onChange={(e) => setQty(item.id, e.target.value)}
                                  style={{ width: '46px', padding: '4px', borderRadius: '6px', border: '1px solid #ddd' }} disabled={!item.available} />
                              </td>
                              <td style={tdStyle}><button onClick={() => addToCart(item)} disabled={!item.available} style={buttonStyle(colors.primary)}>Add</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ flex: 1, minWidth: '320px' }}>
                <div style={cardStyle}>
                  <h3 style={titleStyle}>🛒 Cart</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead><tr><th style={thStyle}>Item</th><th style={thStyle}>Qty</th><th style={thStyle}>Total</th><th style={thStyle}></th></tr></thead>
                    <tbody>
                      {order.items.map((item) => (
                        <tr key={item.id}>
                          <td style={tdStyle}>{item.name}</td>
                          <td style={tdStyle}>{item.qty}</td>
                          <td style={tdStyle}>₹{item.price * item.qty}</td>
                          <td style={tdStyle}><button onClick={() => deleteFromCart(item.id)} style={buttonStyle(colors.danger)}>✕</button></td>
                        </tr>
                      ))}
                      {order.items.length === 0 && <tr><td style={tdStyle} colSpan="4">Cart is empty</td></tr>}
                    </tbody>
                  </table>

                  <div style={{ marginTop: '15px', background: colors.bg, borderRadius: '10px', padding: '12px' }}>
                    <p style={{ margin: '4px 0' }}>Cart Total: ₹{cartTotal.toFixed(2)}</p>
                    <p style={{ margin: '4px 0' }}>Tax (10%): ₹{tax.toFixed(2)}</p>
                    <p style={{ margin: '4px 0', fontWeight: 700, fontSize: '17px' }}>Grand Total: ₹{grandTotal.toFixed(2)}</p>
                  </div>

                  <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button onClick={sendToKitchen} disabled={order.items.length === 0} style={buttonStyle(colors.warning)}>Send to Kitchen</button>
                    <button onClick={printBill} disabled={order.items.length === 0} style={buttonStyle(colors.info)}>Print Bill</button>
                    <button onClick={completeOrder} disabled={order.items.length === 0} style={buttonStyle(colors.success)}>Complete (Paid)</button>
                    <button onClick={cancelOrder} style={buttonStyle(colors.danger)}>Cancel Order</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="printable-bill" style={{ padding: '20px', fontFamily: 'Arial' }}>
              <h2>Restaurant Bill — Takeaway</h2>
              <p>Order ID: {order.orderId}</p>
              <p>Date: {new Date().toLocaleString()}</p>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                <thead><tr><th style={tdStyle}>Item</th><th style={tdStyle}>Price</th><th style={tdStyle}>Qty</th><th style={tdStyle}>Total</th></tr></thead>
                <tbody>{order.items.map((item) => <tr key={item.id}><td style={tdStyle}>{item.name}</td><td style={tdStyle}>₹{item.price}</td><td style={tdStyle}>{item.qty}</td><td style={tdStyle}>₹{item.price * item.qty}</td></tr>)}</tbody>
              </table>
              <p>Cart Total: ₹{cartTotal.toFixed(2)}</p>
              <p>Tax (10%): ₹{tax.toFixed(2)}</p>
              <p><strong>Grand Total: ₹{grandTotal.toFixed(2)}</strong></p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default TakeawayPage;