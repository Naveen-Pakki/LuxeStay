import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Pagination } from '../../components/common/Pagination';
import { adminApi, getApiErrorMessage } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateDisplay } from '../../utils/pricing';

const PAGE_SIZE = 10;

export function AdminPaymentsPage() {
  const { addToast } = useApp();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const loadPayments = async (m = methodFilter, s = statusFilter) => {
    setLoading(true);
    try {
      const res = await adminApi.getPayments({ method: m, status: s });
      setPayments(res.data);
      setPage(1);
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Could not load payments.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments(methodFilter, statusFilter);
  }, [methodFilter, statusFilter]);

  const handleMarkCashReceived = async (payment) => {
    try {
      await adminApi.markCashReceived(payment.id);
      addToast(`Cash payment ${payment.transactionReference} marked RECEIVED.`, 'success');
      await loadPayments(methodFilter, statusFilter);
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Failed to confirm cash receipt.'), 'error');
    }
  };

  const successTotal = payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalPages = Math.max(1, Math.ceil(payments.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = payments.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <AdminLayout title="Payment Management" subtitle="Simulated UPI, Card, and Cash payment records.">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <select className="form-control" style={{ width: 'auto' }} value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
            <option value="ALL">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="CASH">Cash</option>
          </select>
          <select className="form-control" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="SUCCESS">Success</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          Collected (Success): <strong className="tabular-nums">{formatCurrency(successTotal)}</strong>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading payment records..." />
      ) : rows.length === 0 ? (
        <div className="empty-state"><h3>No payment records</h3><p>Simulated customer payments appear here.</p></div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction Ref</th>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action / Notes</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td><strong className="tabular-nums">{p.transactionReference}</strong></td>
                    <td>{p.bookingCode}</td>
                    <td>{p.customerName}</td>
                    <td><Badge variant="neutral">{p.method}</Badge></td>
                    <td className="tabular-nums"><strong>{formatCurrency(p.amount)}</strong></td>
                    <td><Badge status={p.status} /></td>
                    <td>{formatDateDisplay(p.createdAt)}</td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      {p.method === 'CASH' && p.status === 'PENDING' ? (
                        <button type="button" className="btn btn--success btn--sm" onClick={() => handleMarkCashReceived(p)}>
                          <CheckCircle2 size={14} /> Mark Received
                        </button>
                      ) : (
                        p.notes
                      )}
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
