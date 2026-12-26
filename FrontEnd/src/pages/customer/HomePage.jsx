import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wifi, ShieldCheck, CalendarCheck, Headphones, MapPin } from 'lucide-react';
import { roomApi, getApiErrorMessage } from '../../services/api';
import { SearchBar } from '../../components/customer/SearchBar';
import { RoomCard } from '../../components/customer/RoomCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const FACILITIES = [
  { icon: Wifi, title: 'Free High-Speed Wi-Fi', desc: 'Reliable internet access in every room and shared lounge.' },
  { icon: CalendarCheck, title: 'Instant Availability', desc: 'Real-time check-in/out search with automatic price calculation.' },
  { icon: ShieldCheck, title: 'Safe Booking Flow', desc: 'Protected accounts with simulated UPI, card, and cash testing.' },
  { icon: Headphones, title: '24/7 Front Desk', desc: 'Friendly assistance for check-in, requests, and cancellations.' },
];

export function HomePage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    roomApi
      .getAll()
      .then((res) => {
        if (active) setRooms(res.data);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load featured rooms.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredRooms = rooms.filter((r) => r.featured).slice(0, 3);
  const displayRooms = featuredRooms.length >= 3 ? featuredRooms : rooms.slice(0, 3);

  return (
    <>
      <section className="hero">
        <img
          src="/images/hero-hotel.jpg"
          alt="LuxeStay hotel pool and terrace"
          className="hero__media"
          decoding="async"
        />
        <div className="hero__scrim" />
        <div className="container">
          <div className="hero__content">
            <span className="hero__pill">
              <MapPin size={13} /> LuxeStay · Your Stay, Your Comfort
            </span>
            <h1 className="hero__title">Find Your Perfect Stay</h1>
            <p className="hero__subtitle">
              Comfortable rooms, easy reservations and a better travel experience.
            </p>
            <div className="hero__cta">
              <Link to="/rooms" className="btn btn--primary btn--lg">
                Browse Rooms <ArrowRight size={16} />
              </Link>
              <Link to="/register" className="btn btn--outline-light btn--lg">
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container hero-search-wrap">
        <SearchBar />
      </div>

      <section className="page-section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 16,
              marginBottom: 26,
            }}
          >
            <div>
              <span className="eyebrow">Featured Selection</span>
              <h2 className="section-heading" style={{ marginTop: 4 }}>Popular Rooms &amp; Suites</h2>
              <p className="section-subheading" style={{ marginTop: 4 }}>
                Explore guest-favorite Single, Double, Deluxe, and Suite accommodations.
              </p>
            </div>
            <Link to="/rooms" className="btn btn--outline btn--sm">
              View All {rooms.length || ''} Rooms <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading featured rooms..." />
          ) : error ? (
            <div className="alert alert--warning">{error}</div>
          ) : (
            <div className="rooms-grid">
              {displayRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="page-section page-section--alt">
        <div className="container">
          <div style={{ marginBottom: 26 }}>
            <span className="eyebrow">Why Choose LuxeStay</span>
            <h2 className="section-heading" style={{ marginTop: 4 }}>Hotel Facilities</h2>
            <p className="section-subheading" style={{ marginTop: 4 }}>
              Everything you need for a smooth, relaxing stay from booking to check-out.
            </p>
          </div>

          <div className="pillars-grid">
            {FACILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="pillar-card">
                  <div className="pillar-card__icon">
                    <Icon size={21} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
