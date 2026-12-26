import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { bookingApi, roomApi, getApiErrorMessage } from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  CATEGORY_LABELS,
  addDaysISO,
  calculateBookingPrice,
  createIdempotencyKey,
  formatCurrency,
  formatDateDisplay,
  getTodayISO,
} from '../../utils/pricing';

export function BookingPage() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser, searchCriteria, addToast } = useApp();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || searchCriteria.checkIn || getTodayISO());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || searchCriteria.checkOut || addDaysISO(getTodayISO(), 2));
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || searchCriteria.guests || 1));
  const [specialRequests, setSpecialRequests] = useState('');

  // Stable key prevents duplicate booking rows on accidental double-clicks
  const idempotencyKeyRef = useRef(createIdempotencyKey());

  useEffect(() => {
    let active = true;
    roomApi
      .getById(roomId)
      .then((res) => {
        if (!active) return;
        setRoom(res.data);
        setGuests((prev) => Math.min(Math.max(prev, 1), res.data.capacity));
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load room details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [roomId]);

  if (loading) {
    return <div className="container page-section"><LoadingSpinner label="Preparing booking summary..." /></div>;
  }

  if (!room) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Room not available</h3>
          <p>{error || 'Please choose another room from our collection.'}</p>
          <Link to="/rooms" className="btn btn--primary">Browse Rooms</Link>
        </div>
      </div>
    );
  }

  const pricing = calculateBookingPrice(room.pricePerNight, checkIn, checkOut);

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError('');

    if (checkIn < getTodayISO()) {
      setError('Past dates cannot be selected for check-in.');
      return;
    }
    if (pricing.nights <= 0) {
      setError('Check-out date must be after check-in date.');
      return;
    }
    if (guests > room.capacity) {
      setError(`Guest count cannot exceed room capacity (${room.capacity}).`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingApi.create(
        {
          roomId: room.id,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          numGuests: Number(guests),
          specialRequests: specialRequests.trim() || null,
          idempotencyKey: idempotencyKeyRef.current,
        },
        idempotencyKeyRef.current
      );
      addToast(`Booking ${res.data.bookingCode} created! Complete simulated payment.`, 'success');
      navigate(`/payment/${res.data.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not create booking.'));
      // Generate a fresh key only on conflict/validation so user can adjust dates and retry
      idempotencyKeyRef.current = createIdempotencyKey();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Reservation Checkout</span>
          <h1>Confirm Your Booking</h1>
          <p>Verify your check-in dates, guest count, and price breakdown before proceeding to payment.</p>
          <div className="step-bar">
            <span className="step-pill active">1. Stay Details</span>
            <span className="step-pill">2. Simulated Payment</span>
            <span className="step-pill">3. Confirmation</span>
          </div>
        </div>
      </section>

      <section className="page-section--compact">
        <div className="container">
          <Link
            to={`/rooms/${room.id}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: 22 }}
          >
            <ArrowLeft size={16} /> Back to {room.name}
          </Link>

          <div className="detail-layout">
            <form onSubmit={handleConfirm} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              {error && <div className="alert alert--danger">{error}</div>}

              <div>
                <h2 className="card__title">Stay Dates &amp; Guests</h2>
                <div className="form-grid-3" style={{ marginTop: 14 }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="bk-checkin">Check-In Date</label>
                    <input
                      id="bk-checkin"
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
                    <label className="form-label" htmlFor="bk-checkout">Check-Out Date</label>
                    <input
                      id="bk-checkout"
                      type="date"
                      min={addDaysISO(checkIn, 1)}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="form-control"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="bk-guests">Guests</label>
                    <select
                      id="bk-guests"
                      className="form-control"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                    >
                      {Array.from({ length: room.capacity }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 20 }}>
                <h2 className="card__title">Guest Profile</h2>
                <div className="form-grid-3" style={{ marginTop: 12, fontSize: '0.9rem' }}>
                  <div>
                    <div className="form-label">Name</div>
                    <div style={{ marginTop: 4, fontWeight: 500 }}>{currentUser?.fullName}</div>
                  </div>
                  <div>
                    <div className="form-label">Email</div>
                    <div style={{ marginTop: 4, fontWeight: 500 }}>{currentUser?.email}</div>
                  </div>
                  <div>
                    <div className="form-label">Phone</div>
                    <div style={{ marginTop: 4, fontWeight: 500 }}>{currentUser?.phone}</div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="bk-req">Special Requests (Optional)</label>
                <textarea
                  id="bk-req"
                  rows={3}
                  maxLength={500}
                  className="form-control"
                  placeholder="High floor, late check-in, vegetarian breakfast..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--lg"
                disabled={submitting || !room.available || pricing.nights <= 0}
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Booking & Proceed to Payment'}
              </button>
            </form>

            <aside className="sticky-panel">
              <div className="card">
                <img
                  src={room.imageUrl}
                  alt={room.name}
                  style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: 'var(--radius-xs)', marginBottom: 16 }}
                />
                <span className="eyebrow">{CATEGORY_LABELS[room.category]} · Room #{room.roomNumber}</span>
                <h3 className="font-display" style={{ fontSize: '1.55rem', marginTop: 4 }}>{room.name}</h3>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 12,
                    marginTop: 16,
                    padding: '12px 14px',
                    backgroundColor: 'var(--color-surface-warm)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-xs)',
                    fontSize: '0.82rem',
                  }}
                >
                  <div><div style={{ color: 'var(--color-text-muted)' }}>Check-In</div><strong>{formatDateDisplay(checkIn)}</strong></div>
                  <div><div style={{ color: 'var(--color-text-muted)' }}>Check-Out</div><strong>{formatDateDisplay(checkOut)}</strong></div>
                  <div><div style={{ color: 'var(--color-text-muted)' }}>Nights</div><strong>{pricing.nights} {pricing.nights === 1 ? 'Night' : 'Nights'}</strong></div>
                  <div><div style={{ color: 'var(--color-text-muted)' }}>Guests</div><strong>{guests} {guests === 1 ? 'Guest' : 'Guests'}</strong></div>
                </div>

                <div className="price-breakdown">
                  <div className="price-breakdown__row">
                    <span>{formatCurrency(room.pricePerNight)} × {pricing.nights} nights</span>
                    <span className="tabular-nums">{formatCurrency(pricing.roomSubtotal)}</span>
                  </div>
                  <div className="price-breakdown__row">
                    <span>GST (12%)</span>
                    <span className="tabular-nums">{formatCurrency(pricing.taxes)}</span>
                  </div>
                  <div className="price-breakdown__total">
                    <span>Total Amount</span>
                    <span className="amount tabular-nums">{formatCurrency(pricing.total)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                  <ShieldCheck size={16} color="#1d6b4c" />
                  <span>Status becomes CONFIRMED only after successful simulated payment.</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
