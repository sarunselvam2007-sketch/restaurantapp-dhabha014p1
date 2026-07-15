import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTables } from './TableContext';
import { pageStyle, cardStyle, titleStyle, buttonStyle, colors } from './theme';

const thStyle = { textAlign: 'left', padding: '8px', borderBottom: '2px solid ' + colors.border, fontSize: '13px', color: colors.gray };
const tdStyle = { padding: '8px', borderBottom: '1px solid #f5eadd' };

function CustomerOrderPage() {
  const { tableNumber } = useParams();
  const { menuItems, getOrder, addItemToOrder, removeItemFromOrder, sendToKitchenQueue } = useTables();
  const [quantities, setQuantities] = useState({});
  const [sent, setSent] = useState(false);

  const order = getOrder(tableNumber);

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

  function submitOrder() {
    sendToKitchenQueue(tableNumber, 'Table ' + tableNumber);
    setSent(true);
  }

  const categories = [...new Set(menuItems.map((item) => item.category))];

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ ...titleStyle, textAlign: 'center' }}>Table {tableNumber}</h1>
        <p style={{ textAlign: 'center', color: colors.gray }}>Browse the menu and place your order below.</p>

        {sent && (
          <div style={{ background: '#d3f9d8', padding: '12px', borderRadius: '10px', marginBottom: '15px', textAlign: 'center', fontWeight: 600, color: '#2b8a3e' }}>
            ✅ Order sent to the kitchen!
          </div>
        )}

        <div style={cardStyle}>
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

        <div style={{ ...cardStyle, marginTop: '15px' }}>
          <h3 style={titleStyle}>Your Order</h3>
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
              {order.items.length === 0 && <tr><td style={tdStyle} colSpan="4">No items yet</td></tr>}
            </tbody>
          </table>

          <div style={{ marginTop: '10px', background: colors.bg, borderRadius: '10px', padding: '12px' }}>
            <p style={{ margin: '4px 0' }}>Cart Total: ₹{cartTotal.toFixed(2)}</p>
            <p style={{ margin: '4px 0' }}>Tax (10%): ₹{tax.toFixed(2)}</p>
            <p style={{ margin: '4px 0', fontWeight: 700 }}>Grand Total: ₹{grandTotal.toFixed(2)}</p>
          </div>

          <button onClick={submitOrder} disabled={order.items.length === 0} style={{ ...buttonStyle(colors.success), marginTop: '12px', width: '100%', padding: '12px' }}>
            Send Order to Kitchen
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomerOrderPage;