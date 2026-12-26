import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function LoginPage() {
  const { loginCustomer } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/rooms';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await loginCustomer(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(redirect);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="eyebrow">Customer Portal</span>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-obsidian)', marginTop: 4, marginBottom: 6 }}>
          Customer Sign In
        </h1>
        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 20 }}>
          Sign in to book rooms, view booking history, and manage your profile.
        </p>

        {error && <div className="alert alert--danger" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email Address</label>
            <input id="login-email" type="email" className="form-control" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input id="login-password" type="password" className="form-control" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting} style={{ marginTop: 4 }}>
            <LogIn size={16} /> {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--color-border)', fontSize: '0.86rem', color: 'var(--color-text-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span>New guest? <Link to="/register" style={{ color: 'var(--color-obsidian)', fontWeight: 600 }}>Register</Link></span>
          <Link to="/admin/login" style={{ color: 'var(--color-text-secondary)' }}>Admin Login →</Link>
        </div>
      </div>
    </div>
  );
}
