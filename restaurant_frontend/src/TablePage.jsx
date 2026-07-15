import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTables } from './TableContext';
import BackButton from './BackButton';
import { pageStyle, containerStyle, cardStyle, titleStyle, buttonStyle, inputStyle, colors } from './theme';

function TablePage() {
  const { tables, addTable, removeTable } = useTables();
  const [newTableNumber, setNewTableNumber] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  function handleAdd() {
    if (newTableNumber === '') return;
    const success = addTable(Number(newTableNumber));
    if (!success) { alert('Table already exists.'); return; }
    setNewTableNumber('');
  }
  function handleRemove(number) {
    if (window.confirm('Remove Table ' + number + '?')) removeTable(number);
  }
  function getCardStyle(status) {
    return {
      display: 'block', cursor: 'pointer', padding: '24px 10px', width: '120px', textAlign: 'center',
      borderRadius: '14px', color: 'white', textDecoration: 'none', fontWeight: 700,
      boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
      background: status === 'Free' ? 'linear-gradient(135deg, #40c057, #2f9e44)' : 'linear-gradient(135deg, #ff6b6b, #e03131)',
    };
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <BackButton />

        <div style={{ position: 'relative' }}>
          <h1 style={{ ...titleStyle, textAlign: 'center' }}>🍽️ Table Management</h1>
          <button
            onClick={() => setShowSettings(true)}
            title="Manage Tables"
            style={{
              position: 'absolute', top: '0', right: '0',
              width: '40px', height: '40px', borderRadius: '50%',
              border: 'none', background: colors.primary, color: 'white',
              fontSize: '18px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
            }}
          >
            ⚙️
          </button>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
          <Link to="/takeaway" style={{ ...buttonStyle(colors.warning), textDecoration: 'none', display: 'inline-block' }}>🥡 Takeaway</Link>
          <Link to="/history" style={{ ...buttonStyle(colors.info), textDecoration: 'none', display: 'inline-block' }}>📜 Order History</Link>
          <Link to="/menu" style={{ ...buttonStyle(colors.primary), textDecoration: 'none', display: 'inline-block' }}>📋 Menu Management</Link>
        </div>

        <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {tables.map((table) => (
            <Link key={table.id} to={'/counter/' + table.number} style={getCardStyle(table.status)}>
              <div style={{ fontSize: '15px' }}>Table {table.number}</div>
              <div style={{ fontSize: '12px', marginTop: '4px' }}>{table.status === 'Free' ? '🟢 Free' : '🔴 Occupied'}</div>
            </Link>
          ))}
        </div>

        {showSettings && (
          <div
            onClick={() => setShowSettings(false)}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.45)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', zIndex: 1000,
              padding: '20px',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ ...cardStyle, width: '100%', maxWidth: '420px', position: 'relative' }}
            >
              <button
                onClick={() => setShowSettings(false)}
                style={{
                  position: 'absolute', top: '10px', right: '10px',
                  border: 'none', background: 'transparent', fontSize: '20px',
                  cursor: 'pointer', lineHeight: 1,
                }}
              >
                ✕
              </button>
              <h3 style={titleStyle}>Add / Remove Tables</h3>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '15px', flexWrap: 'wrap' }}>
                <input type="number" placeholder="Table number" value={newTableNumber} onChange={(e) => setNewTableNumber(e.target.value)} style={inputStyle} />
                <button onClick={handleAdd} style={buttonStyle(colors.success)}>+ Add Table</button>
              </div>
              {tables.map((table) => (
                <div key={table.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f1e3d3' }}>
                  <span>Table {table.number} — {table.status}</span>
                  <button onClick={() => handleRemove(table.number)} style={buttonStyle(colors.danger)}>Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TablePage;