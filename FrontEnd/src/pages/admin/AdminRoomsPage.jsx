import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { RoomFormModal } from '../../components/admin/RoomFormModal';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { roomApi, getApiErrorMessage } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { CATEGORY_LABELS, formatCurrency } from '../../utils/pricing';

export function AdminRoomsPage() {
  const { addToast } = useApp();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadRooms = async () => {
    setLoading(true);
    try {
      const res = await roomApi.getAll();
      setRooms(res.data);
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Could not load rooms.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingRoom) {
        await roomApi.update(editingRoom.id, payload);
        addToast(`Updated ${payload.name}.`, 'success');
      } else {
        await roomApi.create(payload);
        addToast(`Created ${payload.name}.`, 'success');
      }
      setModalOpen(false);
      await loadRooms();
      return null;
    } catch (err) {
      return getApiErrorMessage(err, 'Could not save room.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (room) => {
    try {
      await roomApi.toggleAvailability(room.id);
      addToast(`Updated availability for ${room.name}.`, 'success');
      await loadRooms();
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Toggle failed.'), 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await roomApi.remove(deleteTarget.id);
      addToast(`Deleted ${deleteTarget.name}.`, 'success');
      setDeleteTarget(null);
      await loadRooms();
    } catch (err) {
      addToast(getApiErrorMessage(err, 'Cannot delete room.'), 'error');
      setDeleteTarget(null);
    }
  };

  return (
    <AdminLayout title="Room Management" subtitle="Add, edit, delete rooms and control booking availability.">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          Total: <strong>{rooms.length}</strong> · Available: <strong>{rooms.filter((r) => r.available).length}</strong>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => { setEditingRoom(null); setModalOpen(true); }}>
          <Plus size={16} /> Add Room
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading rooms..." />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Room</th>
                <th>No.</th>
                <th>Category</th>
                <th>Capacity</th>
                <th>Price / Night</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={room.imageUrl} alt={room.name} className="table-thumb" />
                      <div>
                        <div style={{ fontWeight: 600 }}>{room.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{room.sizeSqFt} sq ft · {room.bedType}</div>
                      </div>
                    </div>
                  </td>
                  <td><strong>#{room.roomNumber}</strong></td>
                  <td><Badge variant="gold">{CATEGORY_LABELS[room.category] || room.category}</Badge></td>
                  <td>{room.capacity}</td>
                  <td className="tabular-nums"><strong>{formatCurrency(room.pricePerNight)}</strong></td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleToggle(room)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'transparent', border: 'none', padding: 0 }}
                    >
                      {room.available ? <ToggleRight size={22} color="#1d6b4c" /> : <ToggleLeft size={22} color="#8e2a31" />}
                      <Badge status={room.available ? 'AVAILABLE' : 'UNAVAILABLE'} />
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => { setEditingRoom(room); setModalOpen(true); }}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button type="button" className="btn btn--danger btn--sm" onClick={() => setDeleteTarget(room)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <RoomFormModal isOpen={modalOpen} initialRoom={editingRoom} saving={saving} onClose={() => setModalOpen(false)} onSave={handleSave} />

      <Modal
        isOpen={Boolean(deleteTarget)}
        title="Delete Room"
        onClose={() => setDeleteTarget(null)}
        maxWidth={440}
        footer={
          <>
            <button type="button" className="btn btn--outline" onClick={() => setDeleteTarget(null)}>Cancel</button>
            <button type="button" className="btn btn--danger" onClick={confirmDelete}>Delete</button>
          </>
        }
      >
        <p style={{ fontSize: '0.92rem' }}>Delete <strong>{deleteTarget?.name}</strong> (#{deleteTarget?.roomNumber})?</p>
      </Modal>
    </AdminLayout>
  );
}
