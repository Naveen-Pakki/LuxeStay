import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Users, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { addDaysISO, getTodayISO } from '../../utils/pricing';

export function SearchBar({ onSearch }) {
  const { searchCriteria, setSearchCriteria, addToast } = useApp();
  const navigate = useNavigate();

  const [checkIn, setCheckIn] = useState(searchCriteria.checkIn);
  const [checkOut, setCheckOut] = useState(searchCriteria.checkOut);
  const [guests, setGuests] = useState(searchCriteria.guests);

  const today = getTodayISO();

  const handleCheckInChange = (val) => {
    setCheckIn(val);
    if (checkOut <= val) {
      setCheckOut(addDaysISO(val, 1));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (checkOut <= checkIn) {
      addToast('Check-out date must be after check-in date.', 'error');
      return;
    }
    const next = { checkIn, checkOut, guests: Number(guests) };
    setSearchCriteria(next);
    if (onSearch) {
      onSearch(next);
    } else {
      navigate(`/rooms?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`);
    }
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} aria-label="Search available hotel rooms">
      <div className="search-bar__field">
        <label className="search-bar__label" htmlFor="search-checkin">
          <CalendarDays size={14} /> Check-In
        </label>
        <input
          id="search-checkin"
          type="date"
          min={today}
          value={checkIn}
          onChange={(e) => handleCheckInChange(e.target.value)}
          className="search-bar__input"
          required
        />
      </div>

      <div className="search-bar__field">
        <label className="search-bar__label" htmlFor="search-checkout">
          <CalendarDays size={14} /> Check-Out
        </label>
        <input
          id="search-checkout"
          type="date"
          min={addDaysISO(checkIn, 1)}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="search-bar__input"
          required
        />
      </div>

      <div className="search-bar__field">
        <label className="search-bar__label" htmlFor="search-guests">
          <Users size={14} /> Guests
        </label>
        <select
          id="search-guests"
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="search-bar__input"
        >
          <option value={1}>1 Guest</option>
          <option value={2}>2 Guests</option>
          <option value={3}>3 Guests</option>
          <option value={4}>4 Guests</option>
        </select>
      </div>

      <button type="submit" className="btn btn--primary btn--lg">
        <Search size={16} />
        Check Availability
      </button>
    </form>
  );
}
