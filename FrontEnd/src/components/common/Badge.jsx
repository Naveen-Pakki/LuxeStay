import React from 'react';

const STATUS_MAP = {
  CONFIRMED: { label: 'Confirmed', variant: 'success' },
  SUCCESS: { label: 'Success', variant: 'success' },
  COMPLETED: { label: 'Completed', variant: 'info' },
  PENDING_PAYMENT: { label: 'Pending Payment', variant: 'warning' },
  PENDING: { label: 'Pending', variant: 'warning' },
  FAILED: { label: 'Failed', variant: 'danger' },
  REFUNDED: { label: 'Refunded', variant: 'info' },
  CANCELLED: { label: 'Cancelled', variant: 'danger' },
  AVAILABLE: { label: 'Available', variant: 'success' },
  UNAVAILABLE: { label: 'Unavailable', variant: 'danger' },
};

export function Badge({ status, children, variant }) {
  const mapped = status ? STATUS_MAP[status] : null;
  const resolvedVariant = variant || mapped?.variant || 'neutral';
  const label = children || mapped?.label || status;

  return <span className={`badge badge--${resolvedVariant}`}>{label}</span>;
}
