import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Smartphone,
  CreditCard,
  Banknote,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { bookingApi, paymentApi, getApiErrorMessage } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDateDisplay } from '../../utils/pricing';

const METHODS = [
  { id: 'UPI', icon: Smartphone, title: 'Simulated UPI', desc: 'Instant test success or failure — no UPI PIN required.' },
  { id: 'CARD', icon: CreditCard, title: 'Simulated Card', desc: 'No real card number, CVV, or bank details collected.' },
  { id: 'CASH', icon: Banknote, title: 'Cash at Front Desk', desc: 'Recorded as PENDING until an Admin marks it received.' },
];

export function PaymentPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useApp();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const [method, setMethod] = useState('UPI');
  const [paymentResult, setPaymentResult] = useState(null);

  useEffect(() => {
    let active = true;
    bookingApi
      .getById(bookingId)
      .then((res) => {
        if (active) setBooking(res.data);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Could not load booking details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  const handleCashPayment = async () => {
    setError('');
    setProcessing(true);
    try {
      const initRes = await paymentApi.initiate({ bookingId: booking.id, method: 'CASH' });
      setPaymentResult(initRes.data);
      addToast(`Cash payment recorded (${initRes.data.transactionReference}). Pending Admin receipt.`, 'info');
      const updatedBooking = await bookingApi.getById(booking.id);
      setBooking(updatedBooking.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to record cash payment option.'));
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulate = async (outcome) => {
    setError('');
    setProcessing(true);
    try {
      const initRes = await paymentApi.initiate({ bookingId: booking.id, method });
      const simRes =
        outcome === 'SUCCESS'
          ? await paymentApi.simulateSuccess(initRes.data.id)
          : await paymentApi.simulateFailure(initRes.data.id);

      setPaymentResult(simRes.data);
      const updatedBooking = await bookingApi.getById(booking.id);
      setBooking(updatedBooking.data);

      if (outcome === 'SUCCESS') {
        addToast('Simulated payment succeeded! Booking confirmed.', 'success');
      } else {
        addToast('Simulated payment failed. Booking remains pending payment.', 'error');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Payment simulation failed.'));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="container page-section"><LoadingSpinner label="Loading payment screen..." /></div>;
  }

  if (!booking) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Booking not found</h3>
          <p>{error || 'Return to My Bookings to select an eligible reservation.'}</p>
          <Link to="/my-bookings" className="btn btn--primary">My Bookings</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Educational Test Payment</span>
          <h1>Simulated Payment</h1>
          <p>Choose UPI, Card, or Cash to complete your reservation checkout safely.</p>
          <div className="step-bar">
            <span className="step-pill done">1. Stay Details</span>
            <span className="step-pill active">2. Simulated Payment</span>
            <span className="step-pill">3. Confirmation</span>
          </div>
        </div>
      </section>

      <section className="page-section--compact">
        <div className="container">
          <div className="detail-layout">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="alert alert--warning">
                <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong>Testing &amp; Educational Payment Only.</strong> No real payment gateway is used. No card numbers, CVVs, UPI PINs, or banking credentials are collected or stored.
                </div>
              </div>

              {error && <div className="alert alert--danger">{error}</div>}

              {paymentResult ? (
                <div
                  style={{
                    border: `1px solid ${
                      paymentResult.status === 'SUCCESS'
                        ? 'var(--color-success-border)'
                        : paymentResult.status === 'PENDING'
                        ? 'var(--color-warning-border)'
                        : 'var(--color-danger-border)'
                    }`,
                    backgroundColor:
                      paymentResult.status === 'SUCCESS'
                        ? 'var(--color-success-bg)'
                        : paymentResult.status === 'PENDING'
                        ? 'var(--color-warning-bg)'
                        : 'var(--color-danger-bg)',
                    padding: 28,
                    borderRadius: 'var(--radius-sm)',
                    textAlign: 'center',
                  }}
                >
                  {paymentResult.status === 'SUCCESS' && <CheckCircle2 size={46} color="#1d6b4c" style={{ margin: '0 auto' }} />}
                  {paymentResult.status === 'PENDING' && <Clock size={46} color="#9a6512" style={{ margin: '0 auto' }} />}
                  {paymentResult.status === 'FAILED' && <XCircle size={46} color="#8e2a31" style={{ margin: '0 auto' }} />}

                  <h2 className="font-display" style={{ fontSize: '2rem', marginTop: 12 }}>
                    {paymentResult.status === 'SUCCESS'
                      ? 'Payment Successful'
                      : paymentResult.status === 'PENDING'
                      ? 'Cash Payment Recorded (Pending)'
                      : 'Simulated Payment Failed'}
                  </h2>
                  <p style={{ marginTop: 6, fontSize: '0.92rem', color: 'var(--color-text-secondary)' }}>
                    {paymentResult.notes}
                  </p>

                  <div
                    style={{
                      display: 'inline-grid',
                      gridTemplateColumns: 'auto auto',
                      gap: '8px 24px',
                      textAlign: 'left',
                      marginTop: 20,
                      padding: '16px 24px',
                      backgroundColor: '#fff',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-xs)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <span style={{ color: 'var(--color-text-muted)' }}>Transaction Ref:</span>
                    <strong className="tabular-nums">{paymentResult.transactionReference}</strong>
                    <span style={{ color: 'var(--color-text-muted)' }}>Booking Code:</span>
                    <strong>{paymentResult.bookingCode}</strong>
                    <span style={{ color: 'var(--color-text-muted)' }}>Method:</span>
                    <strong>{paymentResult.method}</strong>
                    <span style={{ color: 'var(--color-text-muted)' }}>Amount:</span>
                    <strong className="tabular-nums">{formatCurrency(paymentResult.amount)}</strong>
                    <span style={{ color: 'var(--color-text-muted)' }}>Payment Status:</span>
                    <Badge status={paymentResult.status} />
                    <span style={{ color: 'var(--color-text-muted)' }}>Booking Status:</span>
                    <Badge status={booking.status} />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 26 }}>
                    {paymentResult.status === 'FAILED' && (
                      <button type="button" className="btn btn--primary" onClick={() => setPaymentResult(null)}>
                        Retry Payment
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn--gold"
                      onClick={() => navigate(`/booking-confirmation/${booking.id}`)}
                    >
                      View Booking Confirmation <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              ) : booking.status !== 'PENDING_PAYMENT' ? (
                <div className="alert alert--info">
                  <div>
                    This booking currently has status <strong>{booking.status}</strong>.{' '}
                    <Link to={`/booking-confirmation/${booking.id}`} style={{ textDecoration: 'underline', fontWeight: 600 }}>
                      View confirmation details
                    </Link>
                    .
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="card__title">Select Payment Method</h2>
                    <div className="payment-methods" style={{ marginTop: 14 }}>
                      {METHODS.map((item) => {
                        const Icon = item.icon;
                        const selected = method === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`payment-method ${selected ? 'selected' : ''}`}
                            onClick={() => setMethod(item.id)}
                          >
                            <Icon size={22} color={selected ? '#2457a6' : '#64748b'} />
                            <span className="payment-method__title">{item.title}</span>
                            <span className="payment-method__desc">{item.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {method === 'CASH' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div className="alert alert--info">
                        <span>
                          Cash payments are recorded as <strong>PENDING</strong> until an administrator confirms cash receipt at the front desk.
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn--primary btn--lg"
                        disabled={processing}
                        onClick={handleCashPayment}
                      >
                        <Banknote size={17} /> {processing ? 'Recording...' : 'Record Cash Payment (Pending)'}
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div className="alert alert--info">
                        <span>
                          Trigger either outcome below to persist a simulated <strong>{method}</strong> transaction record in MySQL and test the booking confirmation logic.
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                        <button
                          type="button"
                          className="btn btn--success btn--lg"
                          disabled={processing}
                          onClick={() => handleSimulate('SUCCESS')}
                        >
                          <CheckCircle2 size={17} /> {processing ? 'Processing...' : 'Simulate Payment Success'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--danger btn--lg"
                          disabled={processing}
                          onClick={() => handleSimulate('FAILED')}
                        >
                          <XCircle size={17} /> Simulate Payment Failure
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <aside className="sticky-panel">
              <div className="card">
                <span className="eyebrow">Booking Summary</span>
                <h3 className="font-display" style={{ fontSize: '1.55rem', marginTop: 6 }}>{booking.roomName}</h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                  Booking ID: <strong style={{ color: 'var(--color-obsidian)' }}>{booking.bookingCode}</strong>
                </div>

                <div className="price-breakdown">
                  <div className="price-breakdown__row"><span>Guest</span><strong>{booking.customerName}</strong></div>
                  <div className="price-breakdown__row"><span>Check-In</span><span>{formatDateDisplay(booking.checkInDate)}</span></div>
                  <div className="price-breakdown__row"><span>Check-Out</span><span>{formatDateDisplay(booking.checkOutDate)}</span></div>
                  <div className="price-breakdown__row"><span>Subtotal ({booking.nights}n)</span><span className="tabular-nums">{formatCurrency(booking.subtotalAmount)}</span></div>
                  <div className="price-breakdown__row"><span>GST (12%)</span><span className="tabular-nums">{formatCurrency(booking.taxAmount)}</span></div>
                  <div className="price-breakdown__total">
                    <span>Amount Payable</span>
                    <span className="amount tabular-nums">{formatCurrency(booking.totalAmount)}</span>
                  </div>
                </div>

                <div style={{ marginTop: 18 }}>
                  <Badge status={booking.status} />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
