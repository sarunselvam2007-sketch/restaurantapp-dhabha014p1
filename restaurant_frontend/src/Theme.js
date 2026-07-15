export const colors = {
  primary: '#e8590c',
  primaryDark: '#d9480f',
  success: '#2f9e44',
  danger: '#e03131',
  warning: '#f08c00',
  info: '#1971c2',
  dark: '#212529',
  gray: '#868e96',
  bg: '#fef6f0',
  card: '#ffffff',
  border: '#f1e3d3',
};

export const pageStyle = {
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #fff8f0 0%, #ffe8d6 100%)',
  fontFamily: "'Segoe UI', Arial, sans-serif",
  padding: '30px 20px',
};

export const containerStyle = {
  maxWidth: '900px',
  margin: '0 auto',
};

export const cardStyle = {
  background: colors.card,
  borderRadius: '14px',
  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
  padding: '20px',
  border: '1px solid ' + colors.border,
};

export const titleStyle = {
  color: colors.dark,
  fontWeight: 700,
  letterSpacing: '0.3px',
};

export function buttonStyle(bg) {
  return {
    backgroundColor: bg,
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '10px 18px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
  };
}

export const inputStyle = {
  padding: '10px 12px',
  borderRadius: '8px',
  border: '1px solid #ddd',
  fontSize: '14px',
  outline: 'none',
};

export const badgeStyle = (bg) => ({
  display: 'inline-block',
  backgroundColor: bg,
  color: 'white',
  borderRadius: '999px',
  padding: '3px 10px',
  fontSize: '12px',
  fontWeight: 600,
});