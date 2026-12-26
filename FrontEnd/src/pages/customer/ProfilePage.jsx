import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { userApi, getApiErrorMessage } from '../../services/api';

export function ProfilePage() {
  const { currentUser, refreshCustomerProfile, addToast } = useApp();

  const [profileForm, setProfileForm] = useState({
    fullName: currentUser?.fullName || '',
    phone: currentUser?.phone || '',
    city: currentUser?.city || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError('');
    setSavingProfile(true);
    try {
      await userApi.updateProfile(profileForm);
      await refreshCustomerProfile();
      addToast('Profile updated successfully.', 'success');
    } catch (err) {
      setProfileError(getApiErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await userApi.changePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      addToast('Password changed successfully.', 'success');
    } catch (err) {
      setPasswordError(getApiErrorMessage(err, 'Could not change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <span className="eyebrow">Account Settings</span>
          <h1>Customer Profile</h1>
          <p>Update your personal details or change your account password.</p>
        </div>
      </section>

      <section className="page-section--compact">
        <div className="container">
          <div className="form-grid-2" style={{ alignItems: 'start' }}>
            <form onSubmit={handleProfileSave} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <User size={20} color="#2457a6" />
                <h2 className="card__title" style={{ marginBottom: 0 }}>Personal Details</h2>
              </div>

              {profileError && <div className="alert alert--danger">{profileError}</div>}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-control" value={currentUser?.email || ''} disabled />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  className="form-control"
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-phone">Phone Number</label>
                <input
                  id="prof-phone"
                  className="form-control"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-city">City</label>
                <input
                  id="prof-city"
                  className="form-control"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>

              <button type="submit" className="btn btn--primary" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>

            <form onSubmit={handlePasswordChange} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Lock size={20} color="#2457a6" />
                <h2 className="card__title" style={{ marginBottom: 0 }}>Change Password</h2>
              </div>

              {passwordError && <div className="alert alert--danger">{passwordError}</div>}

              <div className="form-group">
                <label className="form-label" htmlFor="pw-curr">Current Password</label>
                <input
                  id="pw-curr"
                  type="password"
                  className="form-control"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pw-new">New Password</label>
                <input
                  id="pw-new"
                  type="password"
                  className="form-control"
                  placeholder="Min. 6 characters"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pw-conf">Confirm New Password</label>
                <input
                  id="pw-conf"
                  type="password"
                  className="form-control"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  required
                />
              </div>

              <button type="submit" className="btn btn--gold" disabled={savingPassword}>
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
