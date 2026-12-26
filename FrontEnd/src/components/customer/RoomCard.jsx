import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Maximize2, BedDouble } from 'lucide-react';
import { Badge } from '../common/Badge';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABELS, formatCurrency } from '../../utils/pricing';

export function RoomCard({ room }) {
  const { currentUser, searchCriteria, addToast } = useApp();
  const navigate = useNavigate();

  const facilities =
    room.facilityList ||
    (room.facilities ? room.facilities.split(',').map((s) => s.trim()).filter(Boolean) : []);

  const handleBookNow = () => {
    const target = `/booking/${room.id}?checkIn=${searchCriteria.checkIn}&checkOut=${searchCriteria.checkOut}&guests=${Math.min(
      searchCriteria.guests || 1,
      room.capacity
    )}`;
    if (!currentUser) {
      addToast('Please sign in to complete your booking.', 'info');
      navigate(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }
    navigate(target);
  };

  return (
    <article className="room-card">
      <div className="room-card__image-wrap">
        <img
          src={room.imageUrl}
          alt={room.name}
          className="room-card__image"
          loading="lazy"
          decoding="async"
        />
        <div className="room-card__badge">
          <Badge status={room.available ? 'AVAILABLE' : 'UNAVAILABLE'}>
            {room.available ? 'Available' : 'Unavailable'}
          </Badge>
        </div>
        <span className="room-card__category">
          {CATEGORY_LABELS[room.category] || room.category}
        </span>
      </div>

      <div className="room-card__body">
        <div className="room-card__top-row">
          <h3 className="room-card__title">{room.name}</h3>
          <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
            #{room.roomNumber}
          </span>
        </div>

        <div className="room-card__meta">
          <span className="room-card__meta-item">
            <Users size={14} /> Up to {room.capacity} {room.capacity === 1 ? 'Guest' : 'Guests'}
          </span>
          <span className="room-card__meta-item">
            <Maximize2 size={14} /> {room.sizeSqFt} sq ft
          </span>
          <span className="room-card__meta-item">
            <BedDouble size={14} /> {room.bedType}
          </span>
        </div>

        <p className="room-card__desc">{room.description}</p>

        <div className="room-card__facilities">
          {facilities.slice(0, 3).map((facility) => (
            <span key={facility} className="facility-chip">{facility}</span>
          ))}
          {facilities.length > 3 && (
            <span className="facility-chip">+{facilities.length - 3} more</span>
          )}
        </div>

        <div className="room-card__footer">
          <div className="room-card__price-row">
            <span className="room-card__price-label">Per Night (excl. GST)</span>
            <div className="room-card__price tabular-nums">
              {formatCurrency(room.pricePerNight)} <span>/ night</span>
            </div>
          </div>

          <div className="room-card__actions">
            <Link to={`/rooms/${room.id}`} className="btn btn--outline btn--sm">
              View Details
            </Link>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={!room.available}
              onClick={handleBookNow}
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
