import { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, Link } from 'react-router-dom';
import { TableProvider, useTables } from './TableContext';
import CounterPage from './CounterPage';
import TablePage from './TablePage';
import MenuPage from './MenuPage';
import TakeawayPage from './TakeawayPage';
import HistoryPage from './HistoryPage';
import KitchenPage from './KitchenPage';
import CustomerOrderPage from './CustomerOrderPage';
import BackButton from './BackButton';
import { pageStyle, containerStyle, cardStyle, titleStyle, buttonStyle, inputStyle, colors } from './theme';

function Login() {
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { checkLogin } = useTables();
  const navigate = useNavigate();

  function handleLogin() {
    const match = checkLogin(staffId, password);
    if (!match) { setError('Invalid Staff ID or Password.'); return; }
    setError('');
    if (match.role === 'Admin') navigate('/admin');
    else if (match.role === 'Counter') navigate('/tables');
    else if (match.role === 'Kitchen') navigate('/kitchen');
  }

  return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ ...cardStyle, width: '320px', textAlign: 'center' }}>
        <h1 style={titleStyle}>🍽️ Restaurant Login</h1>
        <input type="text" placeholder="Staff ID" value={staffId} onChange={(e) => setStaffId(e.target.value)}
          style={{ ...inputStyle, width: '100%', marginBottom: '12px', boxSizing: 'border-box' }} />
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ marginLeft: '8px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
        {error && <p style={{ color: colors.danger }}>{error}</p>}
        <button onClick={handleLogin} style={{ ...buttonStyle(colors.primary), width: '100%', marginTop: '12px', padding: '12px' }}>Login</button>
        <div style={{ marginTop: '18px', fontSize: '12px', color: colors.gray, textAlign: 'left' }}>
          <p>Test accounts:</p>
          <p>admin1 / admin123 (Admin)</p>
          <p>counter1 / counter123 (Counter)</p>
          <p>kitchen1 / kitchen123 (Kitchen)</p>
        </div>
      </div>
    </div>
  );
}

function AdminPage() {
  const { history, tables, menuItems, staff, addStaff, removeStaff } = useTables();
  const [showSettings, setShowSettings] = useState(false);
  const [newId, setNewId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('Counter');
  const [newName, setNewName] = useState('');

  const totalRevenue = history.reduce((sum, entry) => sum + entry.total, 0);
  const totalOrders = history.length;
  const dineInCount = history.filter((h) => h.type === 'Dine-in').length;
  const takeawayCount = history.filter((h) => h.type === 'Takeaway').length;
  const availableCount = menuItems.filter((m) => m.available).length;
  const unavailableCount = menuItems.length - availableCount;

  function handleAddStaff() {
    if (newId === '' || newPassword === '' || newName === '') return;
    const success = addStaff(newId, newPassword, newRole, newName);
    if (!success) { alert('Staff ID already exists.'); return; }
    setNewId(''); setNewPassword(''); setNewName(''); setNewRole('Counter');
  }
  function handleRemoveStaff(id) {
    if (window.confirm('Remove this staff account?')) removeStaff(id);
  }

  const statCard = { ...cardStyle, minWidth: '150px', textAlign: 'center' };

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <BackButton />
        <div style={{ position: 'relative', textAlign: 'center' }}>
          <h1 style={titleStyle}>📊 Admin Dashboard</h1>
          <button onClick={() => window.print()} title="Print Report" style={{ fontSize: '24px', background: 'none', border: 'none', cursor: 'pointer', position: 'absolute', right: '50px', top: 0 }}>🖨️</button>
          <button onClick={() => setShowSettings(!showSettings)} title="Settings" style={{ fontSize: '24px', background: 'none', border: 'none', cursor: 'pointer', position: 'absolute', right: 0, top: 0 }}>⚙️</button>
        </div>

        <div style={{ textAlign: 'center', margin: '15px 0' }}>
          <Link to="/tables" style={{ color: colors.primary, fontWeight: 600, marginRight: '15px' }}>Manage Tables</Link>
          <Link to="/menu" style={{ color: colors.primary, fontWeight: 600, marginRight: '15px' }}>Manage Menu</Link>
          <Link to="/kitchen" style={{ color: colors.primary, fontWeight: 600, marginRight: '15px' }}>Kitchen View</Link>
          <Link to="/history" style={{ color: colors.primary, fontWeight: 600 }}>Order History</Link>
        </div>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div style={statCard}><p style={{ color: colors.gray, margin: 0 }}>Revenue</p><h2 style={{ margin: 0 }}>₹{totalRevenue.toFixed(2)}</h2></div>
          <div style={statCard}><p style={{ color: colors.gray, margin: 0 }}>Orders</p><h2 style={{ margin: 0 }}>{totalOrders}</h2></div>
          <div style={statCard}><p style={{ color: colors.gray, margin: 0 }}>Dine-in</p><h2 style={{ margin: 0 }}>{dineInCount}</h2></div>
          <div style={statCard}><p style={{ color: colors.gray, margin: 0 }}>Takeaway</p><h2 style={{ margin: 0 }}>{takeawayCount}</h2></div>
          <div style={statCard}><p style={{ color: colors.gray, margin: 0 }}>Tables</p><h2 style={{ margin: 0 }}>{tables.length}</h2></div>
          <div style={statCard}><p style={{ color: colors.gray, margin: 0 }}>Avail/Unavail</p><h2 style={{ margin: 0 }}>{availableCount}/{unavailableCount}</h2></div>
        </div>

        {showSettings && (
          <div style={{ ...cardStyle, marginTop: '20px' }}>
            <h3 style={titleStyle}>Add Staff Account</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input type="text" placeholder="Staff ID" value={newId} onChange={(e) => setNewId(e.target.value)} style={inputStyle} />
              <input type="text" placeholder="Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={inputStyle} />
              <input type="text" placeholder="Name" value={newName} onChange={(e) => setNewName(e.target.value)} style={inputStyle} />
              <select value={newRole} onChange={(e) => setNewRole(e.target.value)} style={inputStyle}>
                <option value="Admin">Admin</option><option value="Counter">Counter</option><option value="Kitchen">Kitchen</option>
              </select>
              <button onClick={handleAddStaff} style={buttonStyle(colors.success)}>Add Staff</button>
            </div>
            <h3 style={{ ...titleStyle, marginTop: '20px' }}>Existing Staff</h3>
            {staff.map((s) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f5eadd' }}>
                <span>{s.name} — {s.id} ({s.role})</span>
                <button onClick={() => handleRemoveStaff(s.id)} style={buttonStyle(colors.danger)}>Remove</button>
              </div>
            ))}
          </div>
        )}

        <div className="printable-report" style={{ padding: '20px', fontFamily: 'Arial' }}>
          <h2>Restaurant Report</h2>
          <p>Date: {new Date().toLocaleString()}</p>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <tbody>
              <tr><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>Total Revenue</td><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>₹{totalRevenue.toFixed(2)}</td></tr>
              <tr><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>Total Orders</td><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>{totalOrders}</td></tr>
              <tr><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>Dine-in</td><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>{dineInCount}</td></tr>
              <tr><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>Takeaway</td><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>{takeawayCount}</td></tr>
              <tr><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>Tables</td><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>{tables.length}</td></tr>
              <tr><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>Available/Unavailable</td><td style={{ padding: '6px', borderBottom: '1px solid #ccc' }}>{availableCount} / {unavailableCount}</td></tr>
            </tbody>
          </table>
          <h3 style={{ marginTop: '20px' }}>Order History</h3>
          {history.length === 0 && <p>No orders yet.</p>}
          {history.map((entry) => (
            <div key={entry.id} style={{ marginBottom: '10px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
              <strong>{entry.orderId}</strong> — {entry.type}{entry.table && <span> — Table {entry.table}</span>}
              <br /><small>{entry.time}</small><br />Total: ₹{entry.total.toFixed(2)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <TableProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/tables" element={<TablePage />} />
          <Route path="/counter/:tableNumber" element={<CounterPage />} />
          <Route path="/takeaway" element={<TakeawayPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/kitchen" element={<KitchenPage />} />
          <Route path="/order/:tableNumber" element={<CustomerOrderPage />} />
        </Routes>
      </BrowserRouter>
    </TableProvider>
  );
}

export default App;