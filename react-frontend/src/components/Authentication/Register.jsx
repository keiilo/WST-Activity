import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth, getErrorMessage } from '../../api/AuthContext';
import { authStyles as styles } from './authStyles';

export default function Register() {
  const navigate = useNavigate();
  const { register, user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Already signed in (including right after a successful registration)
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await register(form.name, form.email, form.password, form.password_confirmation);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to register. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={{ marginTop: 0 }}>Create account</h2>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <input type="text" name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required className="input" />
          <input type="email" name="email" placeholder="Email Address" value={form.email} onChange={handleChange} required className="input" />
          <input type="password" name="password" placeholder="Password (min. 8 characters)" value={form.password} onChange={handleChange} required className="input" />
          <input type="password" name="password_confirmation" placeholder="Confirm Password" value={form.password_confirmation} onChange={handleChange} required className="input" />
          <button type="submit" disabled={isSubmitting} style={styles.button}>
            {isSubmitting ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p style={styles.footer}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
