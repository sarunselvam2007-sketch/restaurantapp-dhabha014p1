import { useNavigate } from 'react-router-dom';

function BackButton() {
  const navigate = useNavigate();
  function handleLogout() { navigate('/'); }

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
      <button onClick={() => navigate(-1)} title="Back" style={{ fontSize: '20px', padding: '8px 14px', cursor: 'pointer', backgroundColor: '#495057', color: 'white', border: 'none', borderRadius: '6px' }}>⬅</button>
      <button onClick={handleLogout} title="Logout" style={{ fontSize: '20px', padding: '8px 14px', cursor: 'pointer', backgroundColor: '#e03131', color: 'white', border: 'none', borderRadius: '6px' }}>🚪</button>
    </div>
  );
}

export default BackButton;