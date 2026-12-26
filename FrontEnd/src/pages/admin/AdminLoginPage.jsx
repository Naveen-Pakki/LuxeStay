import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function AdminLoginPage() {
  const { loginAdmin } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await loginAdmin(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/admin/dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="auth-card" style={{ maxWidth: 430, borderTop: '4px solid var(--color-obsidian)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">L</span>
            <span className="brand__text">
              <span className="brand__name">LuxeStay</span>
              <span className="brand__tagline">Admin Portal</span>
            </span>
          </Link>
          <ShieldCheck size={22} color="#2457a6" />
        </div>

        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-obsidian)', marginBottom: 14 }}>
          Admin Sign In
        </h1>

        {error && <div className="alert alert--danger" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="adm-email">Administrator Email</label>
            <input id="adm-email" type="email" className="form-control" placeholder="admin@luxestay.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="adm-pass">Password</label>
            <input id="adm-pass" type="password" className="form-control" placeholder="Enter admin password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting} style={{ marginTop: 4 }}>
            {submitting ? 'Signing In...' : 'Sign In to Admin Portal'}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            <ArrowLeft size={14} /> Back to Customer Website
          </Link>
        </div>
      </div>
    </div>
  );
}
