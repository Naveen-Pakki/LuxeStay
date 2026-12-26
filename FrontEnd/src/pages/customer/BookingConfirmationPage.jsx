import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle, Printer } from 'lucide-react';
import { bookingApi, getApiErrorMessage } from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDateDisplay } from '../../utils/pricing';

export function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    bookingApi
      .getById(bookingId)
      .then((res) => {
        if (active) setBooking(res.data);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load booking confirmation.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  if (loading) {
    return <div className="container page-section"><LoadingSpinner label="Loading confirmation..." /></div>;
  }

  if (!booking) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Booking not found</h3>
          <p>{error || 'Please check your booking history.'}</p>
          <Link to="/my-bookings" className="btn btn--primary">My Bookings</Link>
        </div>
      </div>
    );
  }

  return (
    <section className="page-section--compact">
      <div className="container">
        <div className="confirm-card">
          <div style={{ textAlign: 'center' }}>
            {booking.status === 'CONFIRMED' && <CheckCircle2 size={48} color="#1d6b4c" style={{ margin: '0 auto' }} />}
            {booking.status === 'PENDING_PAYMENT' && <Clock size={48} color="#9a6512" style={{ margin: '0 auto' }} />}
            {booking.status === 'CANCELLED' && <XCircle size={48} color="#8e2a31" style={{ margin: '0 auto' }} />}

            <span className="eyebrow" style={{ display: 'block', marginTop: 14 }}>Booking Confirmation</span>
            <h1 className="font-display" style={{ fontSize: '2.4rem', fontWeight: 500, marginTop: 4 }}>
              {booking.bookingCode}
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', marginTop: 6 }}>
              Thank you for choosing LuxeStay — Your Stay, Your Comfort.
            </p>
            <div style={{ display: 'inline-flex', gap: 10, marginTop: 14 }}>
              <Badge status={booking.status} />
              {booking.latestPaymentStatus && (
                <Badge status={booking.latestPaymentStatus}>
                  Payment: {booking.latestPaymentStatus}
                </Badge>
              )}
            </div>
          </div>

          <div className="confirm-grid">
            <div>
              <div className="form-label">Guest Name</div>
              <div style={{ fontWeight: 600, marginTop: 3 }}>{booking.customerName}</div>
            </div>
            <div>
              <div className="form-label">Email</div>
              <div style={{ fontWeight: 500, marginTop: 3 }}>{booking.customerEmail}</div>
            </div>
            <div>
              <div className="form-label">Phone</div>
              <div style={{ fontWeight: 500, marginTop: 3 }}>{booking.customerPhone}</div>
            </div>
            <div>
              <div className="form-label">Room</div>
              <div style={{ fontWeight: 600, marginTop: 3 }}>{booking.roomName} (#{booking.roomNumber})</div>
            </div>
            <div>
              <div className="form-label">Check-In</div>
              <div style={{ fontWeight: 500, marginTop: 3 }}>{formatDateDisplay(booking.checkInDate)}</div>
            </div>
            <div>
              <div className="form-label">Check-Out</div>
              <div style={{ fontWeight: 500, marginTop: 3 }}>{formatDateDisplay(booking.checkOutDate)}</div>
            </div>
            <div>
              <div className="form-label">Duration &amp; Guests</div>
              <div style={{ fontWeight: 500, marginTop: 3 }}>
                {booking.nights} {booking.nights === 1 ? 'Night' : 'Nights'} · {booking.numGuests} {booking.numGuests === 1 ? 'Guest' : 'Guests'}
              </div>
            </div>
            <div>
              <div className="form-label">Transaction Ref</div>
              <div style={{ fontWeight: 600, marginTop: 3 }} className="tabular-nums">
                {booking.latestTransactionReference || 'Not initiated'}
              </div>
            </div>
          </div>

          <div className="price-breakdown">
            <div className="price-breakdown__row">
              <span>Room Subtotal</span>
              <span className="tabular-nums">{formatCurrency(booking.subtotalAmount)}</span>
            </div>
            <div className="price-breakdown__row">
              <span>Taxes &amp; GST (12%)</span>
              <span className="tabular-nums">{formatCurrency(booking.taxAmount)}</span>
            </div>
            <div className="price-breakdown__total">
              <span>Total Amount</span>
              <span className="amount tabular-nums">{formatCurrency(booking.totalAmount)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 28 }}>
            <button type="button" className="btn btn--outline" onClick={() => window.print()}>
              <Printer size={15} /> Print Receipt
            </button>
            {booking.status === 'PENDING_PAYMENT' && (
              <Link to={`/payment/${booking.id}`} className="btn btn--gold">
                Complete Payment
              </Link>
            )}
            <Link to="/my-bookings" className="btn btn--primary">
              Go to My Bookings
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
