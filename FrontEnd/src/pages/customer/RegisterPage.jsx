import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function RegisterPage() {
  const { registerCustomer } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const res = await registerCustomer(form);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/rooms');
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <span className="eyebrow">Customer Portal</span>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-obsidian)', marginTop: 4, marginBottom: 16 }}>
          Create Account
        </h1>

        {error && <div className="alert alert--danger" style={{ marginBottom: 14 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">Full Name</label>
            <input id="reg-name" className="form-control" placeholder="Priya Nair" value={form.fullName} onChange={handleChange('fullName')} required />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email</label>
              <input id="reg-email" type="email" className="form-control" placeholder="priya@example.com" value={form.email} onChange={handleChange('email')} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Phone Number</label>
              <input id="reg-phone" type="tel" className="form-control" placeholder="+91 98765 00000" value={form.phone} onChange={handleChange('phone')} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-city">City (Optional)</label>
            <input id="reg-city" className="form-control" placeholder="Mumbai" value={form.city} onChange={handleChange('city')} />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-pass">Password</label>
              <input id="reg-pass" type="password" className="form-control" placeholder="Min. 6 characters" value={form.password} onChange={handleChange('password')} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
              <input id="reg-confirm" type="password" className="form-control" placeholder="Repeat password" value={form.confirmPassword} onChange={handleChange('confirmPassword')} required />
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting} style={{ marginTop: 4 }}>
            <UserPlus size={16} /> {submitting ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p style={{ marginTop: 18, fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--color-obsidian)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
