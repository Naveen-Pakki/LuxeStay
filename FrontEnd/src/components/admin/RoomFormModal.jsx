import React, { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';

const IMAGE_OPTIONS = [
  { label: 'Deluxe King Suite', url: '/images/room-deluxe-king.jpg' },
  { label: 'Oceanview Terrace Suite', url: '/images/room-ocean-suite.jpg' },
  { label: 'Executive Suite', url: '/images/room-executive.jpg' },
  { label: 'Grand Family Suite', url: '/images/room-family-suite.jpg' },
  { label: 'Royal Penthouse Suite', url: '/images/room-penthouse.jpg' },
  { label: 'Garden Courtyard Twin', url: '/images/room-garden-twin.jpg' },
];

const EMPTY = {
  roomNumber: '',
  name: '',
  category: 'DELUXE',
  description: '',
  facilities: 'High-Speed Wi-Fi, Air Conditioning, Rain Shower, Smart TV',
  capacity: 2,
  sizeSqFt: 420,
  bedType: '1 King Bed',
  pricePerNight: 8500,
  imageUrl: '/images/room-deluxe-king.jpg',
  available: true,
  featured: false,
};

export function RoomFormModal({ isOpen, initialRoom, saving, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialRoom) {
      setForm({
        roomNumber: initialRoom.roomNumber || '',
        name: initialRoom.name || '',
        category: initialRoom.category || 'DELUXE',
        description: initialRoom.description || '',
        facilities: initialRoom.facilities || '',
        capacity: initialRoom.capacity || 2,
        sizeSqFt: initialRoom.sizeSqFt || 400,
        bedType: initialRoom.bedType || '1 King Bed',
        pricePerNight: initialRoom.pricePerNight || 5000,
        imageUrl: initialRoom.imageUrl || '/images/room-deluxe-king.jpg',
        available: Boolean(initialRoom.available),
        featured: Boolean(initialRoom.featured),
      });
    } else {
      setForm(EMPTY);
    }
    setError('');
  }, [initialRoom, isOpen]);

  const setField = (key) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.roomNumber.trim() || !form.name.trim()) {
      setError('Room number and name are required.');
      return;
    }
    const errMsg = await onSave({
      ...form,
      roomNumber: form.roomNumber.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      facilities: form.facilities.trim(),
      capacity: Number(form.capacity),
      sizeSqFt: Number(form.sizeSqFt),
      pricePerNight: Number(form.pricePerNight),
    });
    if (errMsg) {
      setError(errMsg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={initialRoom ? `Edit ${initialRoom.name}` : 'Add New Room'}
      onClose={onClose}
      maxWidth={680}
      footer={
        <>
          <button type="button" className="btn btn--outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="admin-room-form" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : initialRoom ? 'Save Changes' : 'Create Room'}
          </button>
        </>
      }
    >
      <form id="admin-room-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        {error && <div className="alert alert--danger">{error}</div>}

        <div className="form-grid-3">
          <div className="form-group">
            <label className="form-label" htmlFor="rm-num">Room No.</label>
            <input id="rm-num" className="form-control" value={form.roomNumber} onChange={setField('roomNumber')} required />
          </div>
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label" htmlFor="rm-name">Room Name</label>
            <input id="rm-name" className="form-control" value={form.name} onChange={setField('name')} required />
          </div>
        </div>

        <div className="form-grid-3">
          <div className="form-group">
            <label className="form-label" htmlFor="rm-cat">Category</label>
            <select id="rm-cat" className="form-control" value={form.category} onChange={setField('category')}>
              <option value="SINGLE">Single Room</option>
              <option value="DOUBLE">Double Room</option>
              <option value="DELUXE">Deluxe Room</option>
              <option value="SUITE">Suite Room</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="rm-price">Price / Night (₹)</label>
            <input id="rm-price" type="number" min={1} className="form-control" value={form.pricePerNight} onChange={setField('pricePerNight')} required />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="rm-cap">Capacity</label>
            <input id="rm-cap" type="number" min={1} max={10} className="form-control" value={form.capacity} onChange={setField('capacity')} required />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label" htmlFor="rm-size">Size (sq ft)</label>
            <input id="rm-size" type="number" min={100} className="form-control" value={form.sizeSqFt} onChange={setField('sizeSqFt')} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="rm-bed">Bed Type</label>
            <input id="rm-bed" className="form-control" value={form.bedType} onChange={setField('bedType')} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="rm-img">Image URL</label>
          <input id="rm-img" className="form-control" value={form.imageUrl} onChange={setField('imageUrl')} required />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
            {IMAGE_OPTIONS.map((opt) => (
              <button
                key={opt.url}
                type="button"
                className="facility-chip"
                style={{ cursor: 'pointer', background: form.imageUrl === opt.url ? 'var(--color-gold-soft)' : undefined }}
                onClick={() => setForm((p) => ({ ...p, imageUrl: opt.url }))}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="rm-desc">Description</label>
          <textarea id="rm-desc" rows={3} className="form-control" value={form.description} onChange={setField('description')} required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="rm-fac">Facilities (comma-separated)</label>
          <input id="rm-fac" className="form-control" value={form.facilities} onChange={setField('facilities')} required />
        </div>

        <div style={{ display: 'flex', gap: 22 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.available} onChange={setField('available')} />
            Enabled / Available
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.featured} onChange={setField('featured')} />
            Featured on Home Page
          </label>
        </div>
      </form>
    </Modal>
  );
}
