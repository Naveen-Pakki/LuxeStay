import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Users, CalendarCheck2, IndianRupee, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatCard } from '../../components/admin/StatCard';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { adminApi, getApiErrorMessage } from '../../services/api';
import { formatCurrency, formatDateDisplay } from '../../utils/pricing';

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([adminApi.getDashboard(), adminApi.getBookings()])
      .then(([statsRes, bookingsRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setRecentBookings(bookingsRes.data.slice(0, 6));
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Failed to load dashboard data.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminLayout title="Dashboard Overview" subtitle="Live analytics across LuxeStay rooms, customers, bookings, and simulated payments.">
      {error && <div className="alert alert--danger" style={{ marginBottom: 20 }}>{error}</div>}
      {loading || !stats ? (
        <LoadingSpinner label="Loading live dashboard..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard label="Total Rooms" value={stats.totalRooms} meta={`${stats.availableRooms} available / enabled`} icon={BedDouble} />
            <StatCard label="Total Customers" value={stats.totalCustomers} meta="Registered customer accounts" icon={Users} />
            <StatCard label="Total Bookings" value={stats.totalBookings} meta={`${stats.confirmedBookings} confirmed`} icon={CalendarCheck2} />
            <StatCard label="Pending Bookings" value={stats.pendingBookings} meta="Awaiting payment confirmation" icon={Clock} />
          </div>

          <div className="stats-grid stats-grid--3">
            <StatCard label="Completed Stays" value={stats.completedBookings} meta={`${stats.cancelledBookings} cancelled`} icon={CheckCircle2} />
            <StatCard
              label="Simulated Collected"
              value={formatCurrency(stats.totalCollectedAmount)}
              meta={`${stats.successfulPayments} successful · ${stats.failedPayments} failed`}
              icon={IndianRupee}
            />
            <StatCard
              label="Pending Payments"
              value={formatCurrency(stats.pendingCashAmount)}
              meta={`${stats.pendingPayments} pending · ${stats.refundedPayments} refunded`}
              icon={Clock}
            />
          </div>

          <div className="card">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <div>
                <h2 className="card__title">Recent Bookings</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>Latest customer reservations stored in the database.</p>
              </div>
              <Link to="/admin/bookings" className="btn btn--outline btn--sm">Manage All <ArrowRight size={14} /></Link>
            </div>

            {recentBookings.length === 0 ? (
              <div className="empty-state" style={{ padding: 36 }}>
                <p>No customer bookings yet. Bookings placed in the Customer Portal appear here immediately.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Room</th>
                      <th>Dates</th>
                      <th>Total</th>
                      <th>Booking Status</th>
                      <th>Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.bookingCode}</strong></td>
                        <td>
                          <div>{b.customerName}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{b.customerEmail}</div>
                        </td>
                        <td>{b.roomName} (#{b.roomNumber})</td>
                        <td>{formatDateDisplay(b.checkInDate)} – {formatDateDisplay(b.checkOutDate)}</td>
                        <td className="tabular-nums"><strong>{formatCurrency(b.totalAmount)}</strong></td>
                        <td><Badge status={b.status} /></td>
                        <td>{b.latestPaymentStatus ? <Badge status={b.latestPaymentStatus} /> : <Badge variant="neutral">None</Badge>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}
