import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  Edit3,
  AlertCircle,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

export default function StaffCredentialsPanel({
  currentUser,
  staffList = [],
  onUpdateCredentials,
  onResetCredentials
}) {
  const [editingStaff, setEditingStaff] = useState(null);

  // Modal form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const openEditModal = (staff) => {
    setEditingStaff(staff);
    setName(staff.name || '');
    setEmail(staff.email || '');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPwd(false);
    setShowNewPwd(false);
    setShowConfirmPwd(false);
    setError('');
  };

  const closeEditModal = () => {
    setEditingStaff(null);
    setError('');
  };

  useEffect(() => {
    if (!editingStaff) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setEditingStaff(null);
        setError('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingStaff]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingStaff || isSaving) return;
    setError('');

    if (newPassword || confirmPassword) {
      if (!currentPassword) {
        setError('Please enter the current password to set a new password.');
        return;
      }
      if (newPassword.length < 8) {
        setError('New password must be at least 8 characters long.');
        return;
      }
      if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
        setError('New password must include uppercase, lowercase, and at least one number.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New password and confirmation password do not match.');
        return;
      }
    }

    setIsSaving(true);
    try {
      await onUpdateCredentials(editingStaff, {
        name,
        email,
        currentPassword,
        newPassword: newPassword || ''
      });
      closeEditModal();
    } catch (err) {
      setError(err.message || 'Failed to update credentials.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!editingStaff || isSaving) return;
    setError('');
    if (!window.confirm(`Reset credentials for ${editingStaff.name} back to default?`)) {
      return;
    }

    setIsSaving(true);
    try {
      await onResetCredentials(editingStaff);
      closeEditModal();
    } catch (err) {
      setError(err.message || 'Failed to reset credentials.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="dashboard-panel">
        <div className="panel-header" style={{ marginBottom: '16px' }}>
          <div>
            <h2 className="panel-title">
              <KeyRound size={18} />
              <span>Staff Credentials Directory</span>
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
              View staff login credentials and edit or reset account details.
            </p>
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
            {staffList.length} Staff Accounts
          </span>
        </div>

        <div className="directory-table-wrapper">
          <table className="directory-table">
            <thead>
              <tr>
                <th style={{ width: '28%' }}>Staff Member</th>
                <th style={{ width: '18%' }}>Role</th>
                <th style={{ width: '24%' }}>Email / Login ID</th>
                <th style={{ width: '18%' }}>Password</th>
                <th style={{ width: '12%', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {staffList.map(staff => {
                const isSelf = staff.id === currentUser?.id;

                return (
                  <tr key={staff.id}>
                    <td>
                      <div className="student-avatar-cell">
                        <div className="student-table-avatar">
                          {staff.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="student-table-name" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>{staff.name}</span>
                            {isSelf && (
                              <span
                                style={{
                                  fontSize: '10px',
                                  fontWeight: 700,
                                  padding: '1px 6px',
                                  borderRadius: '999px',
                                  background: 'rgba(37, 99, 235, 0.1)',
                                  color: 'var(--primary)'
                                }}
                              >
                                You
                              </span>
                            )}
                          </div>
                          <div className="table-sub-detail">{staff.department}</div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`division-table-badge ${
                          staff.role === 'superadmin' ? 'badge-div-school' : 'badge-div-college'
                        }`}
                      >
                        {staff.role === 'superadmin' ? <ShieldCheck size={12} /> : <UserCheck size={12} />}
                        <span>{staff.roleLabel}</span>
                      </span>
                    </td>

                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        {staff.email}
                      </span>
                    </td>

                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: 'var(--text-primary)' }}>
                        ••••••••
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div className="table-action-btns" style={{ justifyContent: 'flex-end' }}>
                        {currentUser?.role === 'superadmin' || isSelf ? (
                          <button
                            type="button"
                            className="table-btn"
                            onClick={() => openEditModal(staff)}
                            title={`Edit credentials for ${staff.name}`}
                          >
                            <Edit3 size={13} />
                            <span>Edit</span>
                          </button>
                        ) : (
                          <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600 }}>
                            Restricted
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Reset Staff Credentials Modal */}
      {editingStaff && (
        <div className="modal-overlay active" onClick={closeEditModal}>
          <div className="modal-container" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <KeyRound size={18} />
                <span>Edit Staff Credentials</span>
              </h3>
              <button type="button" className="modal-close" onClick={closeEditModal}>&times;</button>
            </div>

            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#dc2626',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  marginBottom: '14px'
                }}
              >
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div>
                  <label className="form-label">Staff Display Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-input"
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <label className="form-label">Staff Email / Login ID *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    placeholder="staff@local.dev"
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">Current Password (required when changing password)</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showCurrentPwd ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="form-input"
                    placeholder="Enter current password"
                    style={{ paddingRight: '38px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPwd(v => !v)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                    title={showCurrentPwd ? 'Hide password' : 'Show password'}
                  >
                    {showCurrentPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="form-grid">
                <div>
                  <label className="form-label">New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showNewPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="form-input"
                      placeholder="Min. 8 chars (Aa1)"
                      style={{ paddingRight: '38px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPwd(v => !v)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title={showNewPwd ? 'Hide password' : 'Show password'}
                    >
                      {showNewPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="form-label">Confirm New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showConfirmPwd ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="form-input"
                      placeholder="Re-enter new password"
                      style={{ paddingRight: '38px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPwd(v => !v)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none',
                        background: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      title={showConfirmPwd ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="modal-footer-btns">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleReset}
                  style={{ color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2', marginRight: 'auto' }}
                >
                  <RotateCcw size={14} />
                  <span>Reset Credentials</span>
                </button>

                <button type="button" className="btn-secondary" onClick={closeEditModal}>
                  Cancel
                </button>

                <button type="submit" className="btn-primary" disabled={isSaving}>
                  <Save size={14} />
                  <span>{isSaving ? 'Saving...' : 'Update Credentials'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
