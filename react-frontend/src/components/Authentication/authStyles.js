// Shared look for the Login and Register screens (colors come from the theme tokens in index.css)
export const authStyles = {
  page: {
    display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '0 16px',
    background: 'radial-gradient(circle at 15% 10%, var(--color-primary-soft), transparent 45%), var(--color-bg-page)',
  },
  card: {
    backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)', padding: '32px', borderRadius: '18px',
    boxShadow: 'var(--shadow-pop)', width: '100%', maxWidth: '400px', boxSizing: 'border-box',
  },
  error: { backgroundColor: 'var(--err-bg)', color: 'var(--err-text)', padding: '12px', borderRadius: '10px', marginBottom: '16px' },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  button: {
    backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)', border: 'none', padding: '12px',
    borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '15px',
  },
  footer: { marginTop: '18px', fontSize: '14px', color: 'var(--color-text-muted)', textAlign: 'center' },
};
