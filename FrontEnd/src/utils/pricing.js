export const TAX_RATE = 0.12;

export const CATEGORY_LABELS = {
  ALL: 'All Rooms',
  SINGLE: 'Single Room',
  DOUBLE: 'Double Room',
  DELUXE: 'Deluxe Room',
  SUITE: 'Suite Room',
};

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(dateISO, days) {
  const base = dateISO ? new Date(`${dateISO}T00:00:00`) : new Date();
  base.setDate(base.getDate() + days);
  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, '0');
  const day = String(base.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const diff = (end - start) / (1000 * 60 * 60 * 24);
  return diff > 0 ? Math.round(diff) : 0;
}

export function calculateBookingPrice(pricePerNight, checkIn, checkOut) {
  const nights = calculateNights(checkIn, checkOut);
  const roomSubtotal = nights * (Number(pricePerNight) || 0);
  const taxes = Math.round(roomSubtotal * TAX_RATE);
  const total = roomSubtotal + taxes;
  return { nights, roomSubtotal, taxes, total };
}

export function formatDateDisplay(dateISO) {
  if (!dateISO) return '—';
  const clean = String(dateISO).split('T')[0];
  const date = new Date(`${clean}T00:00:00`);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function canCancelBooking(booking) {
  if (!booking) return false;
  return booking.status === 'PENDING_PAYMENT' || booking.status === 'CONFIRMED';
}

export function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
