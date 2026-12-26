import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Pagination } from '../../components/common/Pagination';
import { adminApi, getApiErrorMessage } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateDisplay } from '../../utils/pricing';

const STATUS_OPTIONS = ['PENDING_PAYMENT', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
const PAGE_SIZE = 10;

export function AdminReservationsPage() {
  const { addToast } = useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const loadBookings = async (status = statusFilter, q = search) => {
    setLoading(true);
    try {
      const res = await adminApi.getBookings({ status, search: q.trim() || undefined });
      setBookings(res.data);
      setPage(1);
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Could not load bookings.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings(statusFilter, search);
  }, [statusFilter]);

  const handleStatusChange = async (bookingId, nextStatus) => {
    try {
      await adminApi.updateBookingStatus(bookingId, nextStatus);
      addToast(`Booking status updated to ${nextStatus}.`, 'success');
      await loadBookings(statusFilter, search);
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Status update failed.'), 'error');
    }
  };

  const totalPages = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = bookings.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <AdminLayout title="Booking Management" subtitle="Search, filter, confirm, cancel, and update booking statuses.">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['ALL', ...STATUS_OPTIONS].map((s) => (
            <button
              key={s}
              type="button"
              className={`btn btn--sm ${statusFilter === s ? 'btn--primary' : 'btn--outline'}`}
              onClick={() => setStatusFilter(s)}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadBookings(statusFilter, search);
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input
              className="form-control"
              style={{ paddingLeft: 30, paddingTop: 6, paddingBottom: 6, fontSize: '0.84rem' }}
              placeholder="Booking ID, guest, room..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn--outline btn--sm">Search</button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading bookings..." />
      ) : rows.length === 0 ? (
        <div className="empty-state"><h3>No bookings found</h3><p>Adjust your search or status filter.</p></div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Room</th>
                  <th>Stay Dates</th>
                  <th>Guests</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.bookingCode}</strong></td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{b.customerName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{b.customerEmail}</div>
                    </td>
                    <td>{b.roomName} (#{b.roomNumber})</td>
                    <td>
                      <div>{formatDateDisplay(b.checkInDate)}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>to {formatDateDisplay(b.checkOutDate)} ({b.nights}n)</div>
                    </td>
                    <td>{b.numGuests}</td>
                    <td className="tabular-nums"><strong>{formatCurrency(b.totalAmount)}</strong></td>
                    <td>{b.latestPaymentStatus ? <Badge status={b.latestPaymentStatus} /> : <Badge variant="neutral">None</Badge>}</td>
                    <td>
                      <select
                        className="form-control"
                        style={{ padding: '5px 8px', fontSize: '0.8rem', minWidth: 145 }}
                        value={b.status}
                        onChange={(e) => handleStatusChange(b.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt.replace('_', ' ')}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </AdminLayout>
  );
}
