import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  Check,
  Maximize2,
  Users,
  CalendarDays,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { roomApi, getApiErrorMessage } from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  CATEGORY_LABELS,
  addDaysISO,
  calculateBookingPrice,
  formatCurrency,
  getTodayISO,
} from '../../utils/pricing';

export function RoomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, searchCriteria, setSearchCriteria, addToast } = useApp();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkIn, setCheckIn] = useState(searchCriteria.checkIn || getTodayISO());
  const [checkOut, setCheckOut] = useState(searchCriteria.checkOut || addDaysISO(getTodayISO(), 2));
  const [guests, setGuests] = useState(searchCriteria.guests || 1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    roomApi
      .getById(id)
      .then((res) => {
        if (!active) return;
        setRoom(res.data);
        setGuests((prev) => Math.min(Math.max(prev, 1), res.data.capacity));
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Room not found.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container page-section">
        <LoadingSpinner label="Loading room details..." />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Room unavailable</h3>
          <p>{error || 'This room could not be found.'}</p>
          <Link to="/rooms" className="btn btn--primary">Back to Rooms</Link>
        </div>
      </div>
    );
  }

  const facilities = room.facilityList || (room.facilities ? room.facilities.split(',').map((s) => s.trim()).filter(Boolean) : []);
  const pricing = calculateBookingPrice(room.pricePerNight, checkIn, checkOut);

  const handleBookNow = (e) => {
    e.preventDefault();
    setSearchCriteria({ checkIn, checkOut, guests });
    const bookingUrl = `/booking/${room.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`;
    if (!currentUser) {
      addToast('Please sign in or register before booking a room.', 'info');
      navigate(`/login?redirect=${encodeURIComponent(bookingUrl)}`);
      return;
    }
    navigate(bookingUrl);
  };

  return (
    <section className="page-section--compact">
      <div className="container">
        <Link
          to="/rooms"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: 22 }}
        >
          <ArrowLeft size={16} /> Back to Rooms &amp; Suites
        </Link>

        <div className="detail-layout">
          <div>
            <div style={{ position: 'relative' }}>
              <img src={room.imageUrl} alt={room.name} className="room-hero-image" />
              <div style={{ position: 'absolute', top: 18, left: 18, display: 'flex', gap: 8 }}>
                <Badge status={room.available ? 'AVAILABLE' : 'UNAVAILABLE'}>
                  {room.available ? 'Available' : 'Unavailable'}
                </Badge>
                <Badge variant="gold">{CATEGORY_LABELS[room.category] || room.category}</Badge>
              </div>
            </div>

            <div style={{ marginTop: 28 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <span className="eyebrow">Room #{room.roomNumber}</span>
                  <h1 className="font-display" style={{ fontSize: 'clamp(2.1rem, 3.6vw, 2.9rem)', fontWeight: 500, marginTop: 4 }}>
                    {room.name}
                  </h1>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-muted)' }}>
                    Nightly Rate
                  </div>
                  <div className="font-display tabular-nums" style={{ fontSize: '2.1rem', fontWeight: 600 }}>
                    {formatCurrency(room.pricePerNight)}
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 400, color: 'var(--color-text-muted)' }}> / night</span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: 12,
                  marginTop: 22,
                  padding: '18px 20px',
                  backgroundColor: 'var(--color-surface-alt)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Users size={18} color="#2457a6" />
                  <div>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>Capacity</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Up to {room.capacity} Guests</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Maximize2 size={18} color="#2457a6" />
                  <div>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>Area</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{room.sizeSqFt} sq ft</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <BedDouble size={18} color="#2457a6" />
                  <div>
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>Bed Type</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{room.bedType}</div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 32 }}>
                <h2 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 600 }}>Description</h2>
                <p style={{ marginTop: 10, color: 'var(--color-text-secondary)', fontSize: '0.96rem', lineHeight: 1.8 }}>
                  {room.description}
                </p>
              </div>

              <div style={{ marginTop: 32 }}>
                <h2 className="font-display" style={{ fontSize: '1.75rem', fontWeight: 600 }}>Facilities</h2>
                <div className="facilities-grid">
                  {facilities.map((facility) => (
                    <div key={facility} className="facility-item">
                      <Check size={16} />
                      <span>{facility}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <aside className="sticky-panel">
            <div className="card">
              <span className="eyebrow">Reserve This Room</span>
              <h2 className="card__title" style={{ marginTop: 4 }}>Price Calculator</h2>

              {!room.available && (
                <div className="alert alert--warning" style={{ marginBottom: 16 }}>
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>This room is currently disabled by management and cannot be booked.</span>
                </div>
              )}

              <form onSubmit={handleBookNow} style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 14 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="detail-checkin">
                    <CalendarDays size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} /> Check-In
                  </label>
                  <input
                    id="detail-checkin"
                    type="date"
                    min={getTodayISO()}
                    value={checkIn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCheckIn(val);
                      if (checkOut <= val) setCheckOut(addDaysISO(val, 1));
                    }}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="detail-checkout">
                    <CalendarDays size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} /> Check-Out
                  </label>
                  <input
                    id="detail-checkout"
                    type="date"
                    min={addDaysISO(checkIn, 1)}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="detail-guests">Guests (Max {room.capacity})</label>
                  <select
                    id="detail-guests"
                    className="form-control"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {Array.from({ length: room.capacity }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                    ))}
                  </select>
                </div>

                <div className="price-breakdown">
                  <div className="price-breakdown__row">
                    <span>{formatCurrency(room.pricePerNight)} × {pricing.nights} {pricing.nights === 1 ? 'night' : 'nights'}</span>
                    <span className="tabular-nums">{formatCurrency(pricing.roomSubtotal)}</span>
                  </div>
                  <div className="price-breakdown__row">
                    <span>Taxes &amp; GST (12%)</span>
                    <span className="tabular-nums">{formatCurrency(pricing.taxes)}</span>
                  </div>
                  <div className="price-breakdown__total">
                    <span>Total Estimate</span>
                    <span className="amount tabular-nums">{formatCurrency(pricing.total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn--primary btn--lg btn--block"
                  disabled={!room.available || pricing.nights <= 0}
                >
                  Book Now
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
