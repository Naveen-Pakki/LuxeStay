import React, { useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { adminApi, getApiErrorMessage } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateDisplay } from '../../utils/pricing';

export function AdminCustomersPage() {
  const { addToast } = useApp();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerBookings, setCustomerBookings] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadCustomers = async (q = search) => {
    setLoading(true);
    try {
      const res = await adminApi.getCustomers(q.trim() || undefined);
      setCustomers(res.data);
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Could not load customers.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers('');
  }, []);

  const openHistory = async (cust) => {
    setSelectedCustomer(cust);
    setLoadingHistory(true);
    try {
      const res = await adminApi.getCustomerBookings(cust.id);
      setCustomerBookings(res.data);
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Failed to load customer bookings.'), 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <AdminLayout title="Customer Management" subtitle="Search registered customers and inspect their booking histories.">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadCustomers(search);
        }}
        style={{ display: 'flex', gap: 10, maxWidth: 420, marginBottom: 20 }}
      >
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            className="form-control"
            style={{ paddingLeft: 32 }}
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn--primary">Search</button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading customers..." />
      ) : customers.length === 0 ? (
        <div className="empty-state"><h3>No customers found</h3><p>Registered customer accounts appear here automatically.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>City</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Bookings</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.fullName}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{c.city || '—'}</td>
                  <td>{formatDateDisplay(c.createdAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className="btn btn--outline btn--sm" onClick={() => openHistory(c)}>
                      <Eye size={14} /> View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedCustomer)}
        title={`Bookings — ${selectedCustomer?.fullName || ''}`}
        onClose={() => setSelectedCustomer(null)}
        maxWidth={720}
        footer={<button type="button" className="btn btn--primary" onClick={() => setSelectedCustomer(null)}>Close</button>}
      >
        {loadingHistory ? (
          <LoadingSpinner label="Loading history..." />
        ) : customerBookings.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>This customer has not made any bookings yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table" style={{ minWidth: 560 }}>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Room</th>
                  <th>Dates</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {customerBookings.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.bookingCode}</strong></td>
                    <td>{b.roomName} (#{b.roomNumber})</td>
                    <td>{formatDateDisplay(b.checkInDate)} – {formatDateDisplay(b.checkOutDate)}</td>
                    <td className="tabular-nums">{formatCurrency(b.totalAmount)}</td>
                    <td><Badge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
