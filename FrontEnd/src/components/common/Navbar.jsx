import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function Navbar() {
  const { currentUser, logoutCustomer } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutCustomer();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <>
      <div className="preview-ribbon">
        <strong>LuxeStay</strong> — Simulated Payment Testing Environment (UPI / Card / Cash). No real transactions are processed.
      </div>
      <header className="navbar">
        <div className="container navbar__inner">
          <Link to="/" className="brand" onClick={closeMenu}>
            <span className="brand__mark" aria-hidden="true">L</span>
            <span className="brand__text">
              <span className="brand__name">LuxeStay</span>
              <span className="brand__tagline">Your Stay, Your Comfort</span>
            </span>
          </Link>

          <nav className="navbar__links" aria-label="Primary navigation">
            <NavLink to="/" end className="nav-link">Home</NavLink>
            <NavLink to="/rooms" className="nav-link">Rooms &amp; Suites</NavLink>
            {currentUser && (
              <>
                <NavLink to="/my-bookings" className="nav-link">My Bookings</NavLink>
                <NavLink to="/profile" className="nav-link">Profile</NavLink>
              </>
            )}
            <NavLink
              to="/admin/login"
              className="nav-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <ShieldCheck size={14} /> Admin Portal
            </NavLink>
          </nav>

          <div className="navbar__actions">
            {currentUser ? (
              <>
                <Link to="/profile" className="navbar__user">
                  <User size={15} color="#2457a6" />
                  {currentUser.fullName.split(' ')[0]}
                </Link>
                <button type="button" className="btn btn--outline btn--sm" onClick={handleLogout}>
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn--ghost btn--sm">Sign In</Link>
                <Link to="/register" className="btn btn--primary btn--sm">Register</Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="navbar__toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-menu__links">
          <NavLink to="/" end className="mobile-menu__link" onClick={closeMenu}>Home</NavLink>
          <NavLink to="/rooms" className="mobile-menu__link" onClick={closeMenu}>Rooms &amp; Suites</NavLink>
          {currentUser && (
            <>
              <NavLink to="/my-bookings" className="mobile-menu__link" onClick={closeMenu}>My Bookings</NavLink>
              <NavLink to="/profile" className="mobile-menu__link" onClick={closeMenu}>Profile</NavLink>
            </>
          )}
          <NavLink to="/admin/login" className="mobile-menu__link" onClick={closeMenu}>Admin Portal</NavLink>
        </div>
        <div className="mobile-menu__actions">
          {currentUser ? (
            <>
              <div style={{ fontSize: '0.88rem', color: '#6e685f', padding: '4px 0' }}>
                Signed in as <strong>{currentUser.fullName}</strong>
              </div>
              <button type="button" className="btn btn--outline btn--block" onClick={handleLogout}>
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--outline btn--block" onClick={closeMenu}>Sign In</Link>
              <Link to="/register" className="btn btn--primary btn--block" onClick={closeMenu}>Register</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
