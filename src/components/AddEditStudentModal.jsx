import React, { useState, useEffect } from 'react';
import { UserPlus, Save } from 'lucide-react';
import { DIVISION_META, KIT_ITEMS_CATALOG } from '../data/kitConfig';
import { secureRandomInt } from '../services/securityService';

export default function AddEditStudentModal({ isOpen, onClose, onSave, studentToEdit = null }) {
  const isEditing = Boolean(studentToEdit);

  const [division, setDivision] = useState(studentToEdit?.division || 'school');
  const [name, setName] = useState(studentToEdit?.name || '');
  const [studentId, setStudentId] = useState(studentToEdit?.studentId || '');
  const [satsNumber, setSatsNumber] = useState(studentToEdit?.satsNumber || '');
  const [grade, setGrade] = useState(studentToEdit?.grade || '');
  const [section, setSection] = useState(studentToEdit?.section || 'A');
  const [rollNumber, setRollNumber] = useState(studentToEdit?.rollNumber || '01');
  const [email, setEmail] = useState(studentToEdit?.email || '');
  const [phone, setPhone] = useState(studentToEdit?.phone || '');
  const [guardianName, setGuardianName] = useState(studentToEdit?.guardianName || '');
  const [guardianPhone, setGuardianPhone] = useState(studentToEdit?.guardianPhone || '');
  const [preferredSizes, setPreferredSizes] = useState(studentToEdit?.preferredSizes || {});

  useEffect(() => {
    if (!isOpen) return;
    if (studentToEdit) {
      setDivision(studentToEdit.division || 'school');
      setName(studentToEdit.name || '');
      setStudentId(studentToEdit.studentId || '');
      setSatsNumber(studentToEdit.satsNumber || '');
      setGrade(studentToEdit.grade || '');
      setSection(studentToEdit.section || 'A');
      setRollNumber(studentToEdit.rollNumber || '01');
      setEmail(studentToEdit.email || '');
      setPhone(studentToEdit.phone || '');
      setGuardianName(studentToEdit.guardianName || '');
      setGuardianPhone(studentToEdit.guardianPhone || '');
      setPreferredSizes(studentToEdit.preferredSizes || {});
    } else {
      setDivision('school');
      setName('');
      setSection('A');
      setRollNumber('01');
      setEmail('');
      setPhone('');
      setGuardianName('');
      setGuardianPhone('');
      setPreferredSizes({});
    }
  }, [isOpen, studentToEdit]);

  useEffect(() => {
    if (!isOpen) return;
    if (!isEditing) {
      const classes = DIVISION_META[division]?.classes || [];
      setGrade(classes[0] || '');
      const prefix = division === 'school' ? 'TGIS' : division === 'degree' ? 'TDC' : 'TPU';
      setStudentId(`${prefix}-2026-${secureRandomInt(100, 999)}`);
      setSatsNumber(`SATS-2026-${secureRandomInt(100000, 999999)}`);
    }
  }, [division, isEditing, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSizeChange = (itemId, size) => {
    setPreferredSizes(prev => ({ ...prev, [itemId]: size }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter student name.');
      return;
    }

    const payload = {
      name: name.trim(),
      division,
      grade,
      section,
      rollNumber,
      studentId: studentId.trim(),
      satsNumber: satsNumber.trim(),
      email: email.trim(),
      phone: phone.trim(),
      guardianName: guardianName.trim(),
      guardianPhone: guardianPhone.trim(),
      preferredSizes
    };

    onSave(payload, studentToEdit?.id);
    onClose();
  };

  const divisionClasses = DIVISION_META[division]?.classes || [];
  const gradeOptions = grade && !divisionClasses.includes(grade)
    ? [grade, ...divisionClasses]
    : divisionClasses;
  const divisionItems = KIT_ITEMS_CATALOG[division] || [];
  const itemsWithSizes = divisionItems.filter(item => item.hasSize);

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="modal-container" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">
            <UserPlus size={20} />
            <span>{isEditing ? 'Edit Student File' : 'Enroll Student for Materials'}</span>
          </h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Division Selector */}
          <div style={{ marginBottom: '14px' }}>
            <label className="form-label">Institution Division *</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {Object.values(DIVISION_META).map(meta => (
                <button
                  type="button"
                  key={meta.key}
                  disabled={isEditing}
                  onClick={() => setDivision(meta.key)}
                  className={`seg-tab-btn ${division === meta.key ? 'active' : ''}`}
                  style={{ 
                    padding: '8px 10px', 
                    cursor: isEditing ? 'not-allowed' : 'pointer',
                    flexDirection: 'column',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    background: division === meta.key ? 'var(--bg-input)' : '#ffffff'
                  }}
                >
                  <strong style={{ fontSize: '13px' }}>{meta.shortCode}</strong>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{meta.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="form-label">Student Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Student ID *</label>
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="TPU-2026-104"
                className="form-input font-mono"
              />
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="form-label">Class / Stream *</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="form-select"
                required
              >
                {gradeOptions.map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label className="form-label">Section *</label>
                <input
                  type="text"
                  required
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  placeholder="A"
                  className="form-input"
                />
              </div>
              <div>
                <label className="form-label">Roll Number</label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="01"
                  className="form-input"
                />
              </div>
            </div>
          </div>

          <div className="form-grid">
            <div>
              <label className="form-label">SATS Number</label>
              <input
                type="text"
                value={satsNumber}
                onChange={(e) => setSatsNumber(e.target.value)}
                placeholder="SATS-2026-401923"
                className="form-input font-mono"
              />
            </div>
            <div>
              <label className="form-label">Student Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@campus.edu"
                className="form-input"
              />
            </div>
          </div>

          {itemsWithSizes.length > 0 && (
            <div style={{ background: 'var(--bg-input)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '14px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                Uniform / Footwear Sizing Preferences:
              </span>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {itemsWithSizes.map(item => (
                  <div key={item.id} style={{ flex: 1, minWidth: '130px' }}>
                    <label className="form-label">{item.sizeLabel || item.name}:</label>
                    <select
                      value={preferredSizes[item.id] || item.defaultSize || ''}
                      onChange={(e) => handleSizeChange(item.id, e.target.value)}
                      className="form-select"
                    >
                      {item.sizeOptions?.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="modal-footer-btns">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <Save size={14} />
              <span>{isEditing ? 'Save Changes' : 'Enroll Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
