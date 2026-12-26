import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Users,
  CreditCard,
  XCircle,
  BedDouble,
  Eye,
  CheckCircle2,
  Clock,
  UserCog,
} from 'lucide-react';
import { bookingApi, getApiErrorMessage } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { canCancelBooking, formatCurrency, formatDateDisplay } from '../../utils/pricing';

export function MyBookingsPage() {
  const { currentUser, addToast } = useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('UPCOMING');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingApi.getMyBookings();
      setBookings(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load your bookings.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const upcomingCount = bookings.filter(
    (b) => b.status === 'CONFIRMED' || b.status === 'PENDING_PAYMENT'
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;

  const visibleBookings = bookings.filter((b) => {
    if (tab === 'ALL') return true;
    if (tab === 'UPCOMING') return b.status === 'CONFIRMED' || b.status === 'PENDING_PAYMENT';
    if (tab === 'COMPLETED') return b.status === 'COMPLETED';
    if (tab === 'CANCELLED') return b.status === 'CANCELLED';
    return true;
  });

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingApi.cancel(cancelTarget.id);
      addToast(`Booking ${cancelTarget.bookingCode} cancelled.`, 'success');
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Cancellation failed.'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <span className="eyebrow">Customer Dashboard</span>
            <h1>Welcome back, {currentUser?.fullName?.split(' ')[0] || 'Guest'}</h1>
            <p>Track upcoming stays, view booking history, check payment statuses, and manage your profile.</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link to="/profile" className="btn btn--outline btn--sm">
              <UserCog size={15} /> Manage Profile
            </Link>
            <Link to="/rooms" className="btn btn--primary btn--sm">
              Book Another Room
            </Link>
          </div>
        </div>
      </section>

      <section className="page-section--compact">
        <div className="container">
          <div className="welcome-grid">
            <div className="welcome-stat">
              <div>
                <div className="welcome-stat__label">Upcoming Reservations</div>
                <div className="welcome-stat__value tabular-nums">{upcomingCount}</div>
              </div>
              <div className="welcome-stat__icon"><Clock size={20} /></div>
            </div>
            <div className="welcome-stat">
              <div>
                <div className="welcome-stat__label">Completed Stays</div>
                <div className="welcome-stat__value tabular-nums">{completedCount}</div>
              </div>
              <div className="welcome-stat__icon"><CheckCircle2 size={20} /></div>
            </div>
            <div className="welcome-stat">
              <div>
                <div className="welcome-stat__label">Total Bookings</div>
                <div className="welcome-stat__value tabular-nums">{bookings.length}</div>
              </div>
              <div className="welcome-stat__icon"><BedDouble size={20} /></div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {[
              { id: 'UPCOMING', label: 'Upcoming' },
              { id: 'COMPLETED', label: 'Completed' },
              { id: 'CANCELLED', label: 'Cancelled' },
              { id: 'ALL', label: 'All History' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`btn btn--sm ${tab === item.id ? 'btn--primary' : 'btn--outline'}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {error && <div className="alert alert--danger" style={{ marginBottom: 18 }}>{error}</div>}

          {loading ? (
            <LoadingSpinner label="Loading your reservations..." />
          ) : visibleBookings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {visibleBookings.map((booking) => (
                <article key={booking.id} className="booking-card">
                  <img
                    src={booking.roomImageUrl}
                    alt={booking.roomName}
                    className="booking-card__image"
                    loading="lazy"
                    decoding="async"
                  />

                  <div className="booking-card__body">
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                        {booking.bookingCode}
                      </span>
                      <Badge status={booking.status} />
                      {booking.latestPaymentStatus && (
                        <Badge status={booking.latestPaymentStatus}>
                          Payment: {booking.latestPaymentStatus}
                        </Badge>
                      )}
                    </div>

                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-text)' }}>
                      {booking.roomName}
                    </h2>

                    <div className="room-card__meta" style={{ marginTop: 2 }}>
                      <span className="room-card__meta-item">
                        <CalendarDays size={14} /> {formatDateDisplay(booking.checkInDate)} – {formatDateDisplay(booking.checkOutDate)} ({booking.nights}n)
                      </span>
                      <span className="room-card__meta-item">
                        <Users size={14} /> {booking.numGuests} {booking.numGuests === 1 ? 'Guest' : 'Guests'}
                      </span>
                      <span className="room-card__meta-item">
                        <BedDouble size={14} /> Room #{booking.roomNumber}
                      </span>
                    </div>
                  </div>

                  <div className="booking-card__side">
                    <div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)' }}>Total Amount</div>
                      <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                        {formatCurrency(booking.totalAmount)}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' }}>
                      <Link to={`/booking-confirmation/${booking.id}`} className="btn btn--outline btn--sm">
                        <Eye size={14} /> Details
                      </Link>
                      {booking.status === 'PENDING_PAYMENT' && (
                        <Link to={`/payment/${booking.id}`} className="btn btn--primary btn--sm">
                          <CreditCard size={14} /> Pay Now
                        </Link>
                      )}
                      {canCancelBooking(booking) && (
                        <button type="button" className="btn btn--danger btn--sm" onClick={() => setCancelTarget(booking)}>
                          <XCircle size={14} /> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <BedDouble size={34} color="#2457a6" style={{ margin: '0 auto' }} />
              <h3>No reservations in this view</h3>
              <p>Browse our rooms and plan your next comfortable stay at LuxeStay.</p>
              <Link to="/rooms" className="btn btn--primary">Browse Rooms</Link>
            </div>
          )}
        </div>
      </section>

      <Modal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Reservation"
        onClose={() => setCancelTarget(null)}
        maxWidth={460}
        footer={
          <>
            <button type="button" className="btn btn--outline" onClick={() => setCancelTarget(null)}>Keep Booking</button>
            <button type="button" className="btn btn--danger" disabled={cancelling} onClick={confirmCancel}>
              {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </>
        }
      >
        <p style={{ fontSize: '0.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          Cancel reservation <strong>{cancelTarget?.bookingCode}</strong> for <strong>{cancelTarget?.roomName}</strong>?
          Room availability will be released immediately, and any successful simulated payment will be marked <strong>REFUNDED</strong>.
        </p>
      </Modal>
    </>
  );
}
