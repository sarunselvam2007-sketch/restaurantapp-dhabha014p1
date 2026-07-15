import { useState, useEffect, useRef } from 'react';
import { useTables } from './TableContext';
import { playBeep } from './beep';
import BackButton from './BackButton';
import { pageStyle, containerStyle, cardStyle, titleStyle, colors } from './theme';

function KitchenPage() {
  const { kitchenOrders, updateKitchenStatus, removeKitchenOrder, menuItems, toggleMenuAvailability } = useTables();
  const [showMenu, setShowMenu] = useState(false);
  const prevCountRef = useRef(kitchenOrders.length);

  useEffect(() => {
    if (kitchenOrders.length > prevCountRef.current) playBeep();
    prevCountRef.current = kitchenOrders.length;
  }, [kitchenOrders.length]);

  const categories = [...new Set(menuItems.map((item) => item.category))];

  function cardBackground(status) {
    if (status === 'Ready') return '#d3f9d8';
    if (status === 'Cancelled') return '#ffe3e3';
    return '#fff3bf';
  }
  function cardBorder(status) {
    if (status === 'Ready') return colors.success;
    if (status === 'Cancelled') return colors.danger;
    return colors.warning;
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <BackButton />

        <div style={{ position: 'relative', textAlign: 'center', marginBottom: '20px' }}>
          <h1 style={titleStyle}>👨‍🍳 Kitchen — Live Orders</h1>
          <button
            onClick={() => setShowMenu(!showMenu)}
            title="Menu Availability"
            style={{
              fontSize: '22px',
              background: showMenu ? colors.primary : 'none',
              border: '1px solid ' + colors.border,
              borderRadius: '8px',
              cursor: 'pointer',
              position: 'absolute',
              right: 0,
              top: 0,
              padding: '4px 10px',
            }}
          >
            📋
          </button>
        </div>

        {showMenu && (
          <div style={{ ...cardStyle, marginBottom: '25px' }}>
            <h3 style={titleStyle}>Menu Availability</h3>
            <p style={{ color: colors.gray, fontSize: '13px', marginTop: 0 }}>
              Uncheck an item if the kitchen is out of it — it shows as unavailable on all pages.
            </p>

            {categories.map((category) => (
              <div key={category} style={{ marginBottom: '15px' }}>
                <div style={{ fontWeight: 700, color: colors.primaryDark, marginBottom: '8px', fontSize: '15px' }}>
                  {category}
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    {menuItems.filter((item) => item.category === category).map((item) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f5eadd' }}>
                        <td style={{ padding: '8px 4px', width: '36px' }}>
                          <input
                            type="checkbox"
                            checked={item.available}
                            onChange={() => toggleMenuAvailability(item.id)}
                            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ padding: '8px 4px', fontWeight: 500 }}>{item.name}</td>
                        <td style={{ padding: '8px 4px', color: colors.gray }}>₹{item.price}</td>
                        <td style={{ padding: '8px 4px', textAlign: 'right' }}>
                          {item.available
                            ? <span style={{ color: colors.success, fontWeight: 600, fontSize: '13px' }}>✅ Available</span>
                            : <span style={{ color: colors.danger, fontWeight: 600, fontSize: '13px' }}>❌ Out of Stock</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        {kitchenOrders.length === 0 && (
          <p style={{ textAlign: 'center', color: colors.gray }}>No active orders.</p>
        )}

        <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {kitchenOrders.map((order) => (
            <div key={order.id} style={{
              ...cardStyle,
              width: '240px',
              opacity: order.status === 'Cancelled' ? 0.75 : 1,
              background: cardBackground(order.status),
              borderLeft: '4px solid ' + cardBorder(order.status),
            }}>
              <p style={{ margin: 0, fontSize: '12px', color: colors.gray }}>{order.orderId}</p>
              <h3 style={{ marginTop: '4px', marginBottom: '8px' }}>{order.table}</h3>

              <ul style={{ paddingLeft: '18px', margin: '0 0 12px 0', textDecoration: order.status === 'Cancelled' ? 'line-through' : 'none' }}>
                {order.items.map((item) => (
                  <li key={item.id} style={{ marginBottom: '4px' }}>{item.name} × {item.qty}</li>
                ))}
              </ul>

              {order.status === 'Cancelled' ? (
                <div style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>
                  <p style={{ margin: '0 0 10px 0', fontWeight: 700, color: colors.danger }}>❌ Order Cancelled</p>
                  <button
                    onClick={() => removeKitchenOrder(order.id)}
                    style={{ background: colors.dark, color: 'white', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', width: '100%', fontWeight: 600 }}
                  >
                    🗑️ Dismiss
                  </button>
                </div>
              ) : (
                <div style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={order.status === 'Preparing'}
                      onChange={() => updateKitchenStatus(order.id, 'Preparing')}
                      style={{ width: '16px', height: '16px' }}
                    />
                    <span style={{ fontWeight: 600, color: colors.warning }}>Preparing</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={order.status === 'Ready'}
                      onChange={() => updateKitchenStatus(order.id, 'Ready')}
                      style={{ width: '16px', height: '16px' }}
                    />
                    <span style={{ fontWeight: 600, color: colors.success }}>Ready</span>
                  </label>

                  {order.status === 'Ready' && (
                    <button
                      onClick={() => removeKitchenOrder(order.id)}
                      style={{ background: colors.dark, color: 'white', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', width: '100%', fontWeight: 600 }}
                    >
                      ✅ Served / Remove
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default KitchenPage;