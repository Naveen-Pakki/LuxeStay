import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { roomApi, getApiErrorMessage } from '../../services/api';
import { RoomCard } from '../../components/customer/RoomCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Pagination } from '../../components/common/Pagination';
import {
  CATEGORY_LABELS,
  addDaysISO,
  calculateNights,
  formatDateDisplay,
  getTodayISO,
} from '../../utils/pricing';

const CATEGORIES = ['ALL', 'SINGLE', 'DOUBLE', 'DELUXE', 'SUITE'];
const PAGE_SIZE = 6;

export function RoomsPage() {
  const { searchCriteria, setSearchCriteria, addToast } = useApp();
  const [searchParams] = useSearchParams();

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || searchCriteria.checkIn || getTodayISO());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || searchCriteria.checkOut || addDaysISO(getTodayISO(), 2));
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || searchCriteria.guests || 1));
  const [category, setCategory] = useState('ALL');
  const [availabilityMode, setAvailabilityMode] = useState(Boolean(searchParams.get('checkIn')));
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = availabilityMode
          ? await roomApi.searchAvailable({ checkIn, checkOut, guests, category })
          : await roomApi.getAll(category);
        if (active) {
          setRooms(res.data);
          setPage(1);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load rooms from server.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [category, availabilityMode, checkIn, checkOut, guests]);

  const handleApplyDates = (e) => {
    e.preventDefault();
    if (checkOut <= checkIn) {
      addToast('Check-out date must be after check-in date.', 'error');
      return;
    }
    setSearchCriteria({ checkIn, checkOut, guests });
    setAvailabilityMode(true);
  };

  const resetFilters = () => {
    setCategory('ALL');
    setQuery('');
    setGuests(1);
    setAvailabilityMode(false);
    setPage(1);
  };

  const filteredRooms = rooms.filter((room) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      room.name.toLowerCase().includes(q) ||
      room.description.toLowerCase().includes(q) ||
      room.facilities.toLowerCase().includes(q) ||
      room.roomNumber.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRooms = filteredRooms.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const nights = calculateNights(checkIn, checkOut);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Rooms &amp; Suites</h1>
          <p>Filter by category, dates, or guest count to view live room availability.</p>
        </div>
      </section>

      <section className="page-section--compact">
        <div className="container">
          <form className="filter-bar" onSubmit={handleApplyDates}>
            <div className="form-group">
              <label className="form-label" htmlFor="filter-search">Search Keyword</label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
                />
                <input
                  id="filter-search"
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: 32 }}
                  placeholder="Suite, Balcony, Wi-Fi..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-checkin">Check-In</label>
              <input
                id="filter-checkin"
                type="date"
                min={getTodayISO()}
                value={checkIn}
                onChange={(e) => {
                  const val = e.target.value;
                  setCheckIn(val);
                  if (checkOut <= val) setCheckOut(addDaysISO(val, 1));
                }}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-checkout">Check-Out</label>
              <input
                id="filter-checkout"
                type="date"
                min={addDaysISO(checkIn, 1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="filter-guests">Guests</label>
              <select
                id="filter-guests"
                className="form-control"
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
              >
                <option value={1}>1 Guest</option>
                <option value={2}>2 Guests</option>
                <option value={3}>3 Guests</option>
                <option value={4}>4 Guests</option>
              </select>
            </div>

            <button type="submit" className="btn btn--primary">Check Availability</button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`btn btn--sm ${category === cat ? 'btn--primary' : 'btn--outline'}`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {(availabilityMode || category !== 'ALL' || query) && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                <RotateCcw size={14} /> Reset Filters
              </button>
            )}
          </div>

          <div style={{ marginBottom: 16, fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
            {availabilityMode ? (
              <>
                Showing <strong>{filteredRooms.length}</strong> available rooms for{' '}
                <strong>{formatDateDisplay(checkIn)}</strong> – <strong>{formatDateDisplay(checkOut)}</strong>{' '}
                ({nights} {nights === 1 ? 'night' : 'nights'}, {guests} {guests === 1 ? 'guest' : 'guests'})
              </>
            ) : (
              <>Showing <strong>{filteredRooms.length}</strong> rooms.</>
            )}
          </div>

          {error && <div className="alert alert--danger" style={{ marginBottom: 16 }}>{error}</div>}

          {loading ? (
            <LoadingSpinner label="Loading rooms..." />
          ) : paginatedRooms.length > 0 ? (
            <>
              <div className="rooms-grid">
                {paginatedRooms.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
              <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
            </>
          ) : (
            <div className="empty-state">
              <Search size={32} color="#2457a6" style={{ margin: '0 auto' }} />
              <h3>No matching rooms found</h3>
              <p>Try adjusting dates, guest count, or room category.</p>
              <button type="button" className="btn btn--primary" onClick={resetFilters}>Show All Rooms</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
