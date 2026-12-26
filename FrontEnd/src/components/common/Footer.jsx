import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link to="/" className="brand" style={{ color: '#ffffff' }}>
              <span className="brand__mark" aria-hidden="true">L</span>
              <span className="brand__text">
                <span className="brand__name">LuxeStay</span>
                <span className="brand__tagline">Your Stay, Your Comfort</span>
              </span>
            </Link>
            <p style={{ marginTop: 18, fontSize: '0.88rem', maxWidth: 320, lineHeight: 1.7 }}>
              A calm, architectural navy-and-gold sanctuary crafted for effortless stays, thoughtful hospitality, and seamless online reservations.
            </p>
          </div>

          <div>
            <h4>Customer Portal</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/rooms">Rooms &amp; Suites</Link></li>
              <li><Link to="/my-bookings">My Bookings</Link></li>
              <li><Link to="/profile">Customer Profile</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4>Admin Portal</h4>
            <ul>
              <li><Link to="/admin/login">Admin Login</Link></li>
              <li><Link to="/admin/dashboard">Dashboard</Link></li>
              <li><Link to="/admin/rooms">Room Management</Link></li>
              <li><Link to="/admin/bookings">Booking Management</Link></li>
              <li><Link to="/admin/customers">Customer Management</Link></li>
              <li><Link to="/admin/payments">Payment Records</Link></li>
            </ul>
          </div>

          <div>
            <h4>Concierge Desk</h4>
            <ul>
              <li style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <MapPin size={16} color="#93c5fd" style={{ marginTop: 3, flexShrink: 0 }} />
                <span>24 Heritage Boulevard, Marine Drive, Mumbai 400020</span>
              </li>
              <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Phone size={16} color="#93c5fd" style={{ flexShrink: 0 }} />
                <span>+91 22 4800 9100</span>
              </li>
              <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Mail size={16} color="#93c5fd" style={{ flexShrink: 0 }} />
                <span>concierge@luxestay.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} LuxeStay Hotels &amp; Residences. All rights reserved.</span>
          <span>Educational project — simulated payments only, no real money collected.</span>
        </div>
      </div>
    </footer>
  );
}
