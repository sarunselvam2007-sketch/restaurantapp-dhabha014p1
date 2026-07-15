import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTables } from './TableContext';
import { playBeep } from './beep';
import BackButton from './BackButton';
import { pageStyle, containerStyle, cardStyle, titleStyle, buttonStyle, colors } from './theme';

const thStyle = { textAlign: 'left', padding: '8px', borderBottom: '2px solid ' + colors.border, fontSize: '13px', color: colors.gray };
const tdStyle = { padding: '8px', borderBottom: '1px solid #f5eadd' };

function CounterPage() {
  const {
    menuItems, setTableStatus, getOrder, addItemToOrder, removeItemFromOrder, clearOrder,
    addHistory, sendToKitchenQueue, cancelKitchenOrder, kitchenOrders, history,
  } = useTables();
  const { tableNumber } = useParams();
  const navigate = useNavigate();
  const [quantities, setQuantities] = useState({});
  const [showQr, setShowQr] = useState(false);
  const readyIdsRef = useRef([]);

  const order = getOrder(tableNumber);
  const tableHistory = history.filter((h) => String(h.table) === String(tableNumber));

  // Track ALL ready orders across every table/takeaway, so multiple bell notifications can show at once
  const readyOrders = kitchenOrders.filter((o) => o.status === 'Ready');

  useEffect(() => {
    const currentIds = readyOrders.map((o) => o.id);
    const newOnes = currentIds.filter((id) => !readyIdsRef.current.includes(id));
    if (newOnes.length > 0) playBeep();
    readyIdsRef.current = currentIds;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kitchenOrders]);

  function getQty(itemId) { return quantities[itemId] || 1; }
  function setQty(itemId, value) { setQuantities({ ...quantities, [itemId]: Number(value) }); }
  function addToCart(item) {
    if (!item.available) return;
    const qty = getQty(item.id);
    if (qty < 1) return;
    addItemToOrder(tableNumber, item, qty);
  }
  function deleteFromCart(itemId) { removeItemFromOrder(tableNumber, itemId); }

  const cartTotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = cartTotal * 0.1;
  const grandTotal = cartTotal + tax;

  function sendToKitchen() {
    const orderId = sendToKitchenQueue(tableNumber, 'Table ' + tableNumber);
    playBeep();
    alert('Order ' + orderId + ' sent to kitchen for Table ' + tableNumber);
    setTableStatus(tableNumber, 'Occupied');
    navigate('/tables');
  }
  function freeTable() {
    if (order.items.length > 0) {
      addHistory({ orderId: order.orderId, type: 'Dine-in', table: tableNumber, items: order.items, total: grandTotal });
    }
    setTableStatus(tableNumber, 'Free');
    clearOrder(tableNumber);
    navigate('/tables');
  }
  function cancelOrder() {
    if (!window.confirm('Cancel this order for Table ' + tableNumber + '?')) return;
    if (order.orderId) cancelKitchenOrder(order.orderId);
    clearOrder(tableNumber);
    setTableStatus(tableNumber, 'Free');
    navigate('/tables');
  }
  function printBill() { window.print(); }

  const categories = [...new Set(menuItems.map((item) => item.category))];
  const orderUrl = window.location.origin + '/order/' + tableNumber;
  const qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=' + encodeURIComponent(orderUrl);

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <BackButton />

        {readyOrders.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '15px' }}>
            {readyOrders.map((o) => (
              <div
                key={o.id}
                style={{
                  background: '#d3f9d8', color: '#2b8a3e', padding: '10px 16px', borderRadius: '999px',
                  fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.12)', fontSize: '14px',
                }}
              >
                🔔 {o.orderId} — {o.table} Ready
              </div>
            ))}
          </div>
        )}

        <div style={{ position: 'relative', textAlign: 'center', marginBottom: '10px' }}>
          <h1 style={titleStyle}>Table {tableNumber}</h1>
          <button onClick={() => setShowQr(!showQr)} title="Show QR" style={{ fontSize: '22px', background: 'none', border: 'none', cursor: 'pointer', position: 'absolute', right: 0, top: 0 }}>🔳</button>
        </div>

        {showQr && (
          <div style={{ ...cardStyle, textAlign: 'center', marginBottom: '15px' }}>
            <img src={qrUrl} alt="QR" style={{ borderRadius: '8px' }} />
            <p style={{ fontSize: '13px', color: colors.gray }}>Customer scans this to order directly</p>
          </div>
        )}

        {order.orderId && (
          <p style={{ textAlign: 'center' }}>
            <span style={{ background: colors.dark, color: 'white', padding: '4px 12px', borderRadius: '999px', fontSize: '13px', fontWeight: 600 }}>{order.orderId}</span>
          </p>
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
                <p style={{ margin: '4px 0' }}>Tax (1%): ₹{tax.toFixed(2)}</p>
                <p style={{ margin: '4px 0', fontWeight: 700, fontSize: '17px' }}>Grand Total: ₹{grandTotal.toFixed(2)}</p>
              </div>

              <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={sendToKitchen} disabled={order.items.length === 0} style={buttonStyle(colors.success)}>Send to Kitchen</button>
                <button onClick={printBill} disabled={order.items.length === 0} style={buttonStyle(colors.info)}>Print Bill</button>
                <button onClick={freeTable} style={buttonStyle(colors.danger)}>Pay / Free Table</button>
                <button onClick={cancelOrder} style={buttonStyle(colors.dark)}>Cancel Order</button>
              </div>
            </div>
          </div>
        </div>

        <div style={{ ...cardStyle, marginTop: '20px' }}>
          <h3 style={titleStyle}>📜 Previous Orders — Table {tableNumber}</h3>
          {tableHistory.length === 0 && <p style={{ color: colors.gray }}>No past orders for this table yet.</p>}
          {tableHistory.map((entry) => (
            <div key={entry.id} style={{ borderBottom: '1px solid #f5eadd', padding: '8px 0' }}>
              <span style={{ background: colors.dark, color: 'white', padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>{entry.orderId}</span>{' '}
              <small style={{ color: colors.gray }}>{entry.time}</small>
              <ul style={{ margin: '6px 0' }}>{entry.items.map((item) => <li key={item.id}>{item.name} × {item.qty} = ₹{item.price * item.qty}</li>)}</ul>
              <strong>Total: ₹{entry.total.toFixed(2)}</strong>
            </div>
          ))}
        </div>

        <div className="printable-bill" style={{ padding: '20px', fontFamily: 'Arial' }}>
          <h2>Restaurant Bill</h2>
          <p>Order ID: {order.orderId}</p>
          <p>Table: {tableNumber}</p>
          <p>Date: {new Date().toLocaleString()}</p>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <thead><tr><th style={tdStyle}>Item</th><th style={tdStyle}>Price</th><th style={tdStyle}>Qty</th><th style={tdStyle}>Total</th></tr></thead>
            <tbody>{order.items.map((item) => <tr key={item.id}><td style={tdStyle}>{item.name}</td><td style={tdStyle}>₹{item.price}</td><td style={tdStyle}>{item.qty}</td><td style={tdStyle}>₹{item.price * item.qty}</td></tr>)}</tbody>
          </table>
          <p>Cart Total: ₹{cartTotal.toFixed(2)}</p>
          <p>Tax (1%): ₹{tax.toFixed(2)}</p>
          <p><strong>Grand Total: ₹{grandTotal.toFixed(2)}</strong></p>
        </div>
      </div>
    </div>
  );
}

export default CounterPage;