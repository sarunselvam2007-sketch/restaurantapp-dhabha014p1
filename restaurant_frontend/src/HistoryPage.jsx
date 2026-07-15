import { useTables } from './TableContext';
import BackButton from './BackButton';
import { pageStyle, containerStyle, cardStyle, titleStyle, colors } from './theme';

function HistoryPage() {
  const { history } = useTables();

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <BackButton />
        <h1 style={{ ...titleStyle, textAlign: 'center' }}>📜 Order History</h1>
        {history.length === 0 && <p style={{ textAlign: 'center' }}>No completed orders yet.</p>}
        {history.map((entry) => (
          <div key={entry.id} style={{ ...cardStyle, marginBottom: '15px' }}>
            <span style={{ background: colors.dark, color: 'white', padding: '3px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>{entry.orderId}</span>{' '}
            <strong>{entry.type}</strong>
            {entry.table && <span> — Table {entry.table}</span>}
            <br />
            <small style={{ color: colors.gray }}>{entry.time}</small>
            <ul>{entry.items.map((item) => <li key={item.id}>{item.name} × {item.qty} = ₹{item.price * item.qty}</li>)}</ul>
            <strong>Total: ₹{entry.total.toFixed(2)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HistoryPage;