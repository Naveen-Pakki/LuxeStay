import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck2,
  Users,
  CreditCard,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function AdminLayout({ title, subtitle, children }) {
  const { adminUser, logoutAdmin } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="admin-shell">
      {sidebarOpen && <div className="admin-overlay" onClick={closeSidebar} aria-hidden="true" />}

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar__brand">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link to="/admin/dashboard" className="brand" onClick={closeSidebar}>
              <span className="brand__mark" aria-hidden="true">L</span>
              <span className="brand__text">
                <span className="brand__name">LuxeStay</span>
                <span className="brand__tagline">Admin Console</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={closeSidebar}
              className="admin-menu-btn"
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin navigation">
          <NavLink to="/admin/dashboard" className="admin-nav-link" onClick={closeSidebar}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/admin/rooms" className="admin-nav-link" onClick={closeSidebar}>
            <BedDouble size={18} /> Rooms
          </NavLink>
          <NavLink to="/admin/bookings" className="admin-nav-link" onClick={closeSidebar}>
            <CalendarCheck2 size={18} /> Bookings
          </NavLink>
          <NavLink to="/admin/customers" className="admin-nav-link" onClick={closeSidebar}>
            <Users size={18} /> Customers
          </NavLink>
          <NavLink to="/admin/payments" className="admin-nav-link" onClick={closeSidebar}>
            <CreditCard size={18} /> Payments
          </NavLink>
        </nav>

        <div className="admin-sidebar__footer">
          <Link to="/" className="admin-nav-link" style={{ border: '1px solid var(--color-border)' }}>
            <ExternalLink size={16} /> Customer Website
          </Link>
          <button
            type="button"
            className="admin-nav-link"
            onClick={handleLogout}
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', color: 'var(--color-danger)' }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button type="button" className="admin-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
              <Menu size={20} />
            </button>
            <div>
              <h1 className="font-display" style={{ fontSize: '1.85rem', fontWeight: 600, lineHeight: 1.1 }}>{title}</h1>
              {subtitle && <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{subtitle}</p>}
            </div>
          </div>

          <span className="badge badge--gold">{adminUser?.email || 'ADMIN'}</span>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
