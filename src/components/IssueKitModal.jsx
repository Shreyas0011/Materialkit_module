import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  Package, 
  RotateCcw,
  CheckSquare,
  ListChecks
} from 'lucide-react';
import { 
  DIVISION_META, 
  getKitItemsForDivision, 
  calculateStudentKitProgress 
} from '../data/kitConfig';

export default function IssueKitModal({ 
  student, 
  currentUser, 
  catalog,
  isOpen, 
  onClose, 
  onConfirmIssue,
  onResetKit
}) {
  const division = student?.division || 'college';
  const divisionMeta = DIVISION_META[division] || DIVISION_META.college;
  const kitItems = catalog?.[division] || getKitItemsForDivision(division);
  const progress = calculateStudentKitProgress(student);

  const [selectedItems, setSelectedItems] = useState({});
  const [sizes, setSizes] = useState({});
  const [notes, setNotes] = useState('');
  const [staffName, setStaffName] = useState(currentUser?.name || 'Vani Sridhar');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !student) return;
    const initialSelected = {};
    const initialSizes = {};
    const items = catalog?.[student.division] || getKitItemsForDivision(student.division);

    items.forEach(item => {
      const isAlreadyCollected = student.collectedItems?.[item.id]?.isCollected;
      initialSelected[item.id] = !isAlreadyCollected;
      initialSizes[item.id] = 
        student.collectedItems?.[item.id]?.size || 
        student.preferredSizes?.[item.id] || 
        item.defaultSize || 
        '';
    });

    setSelectedItems(initialSelected);
    setSizes(initialSizes);
    setStaffName(currentUser?.name || 'Vani Sridhar');
    setNotes('');
  }, [student, isOpen, currentUser?.name, catalog]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !student) return null;

  const handleToggleItem = (itemId) => {
    setSelectedItems(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const handleSelectAll = () => {
    const updated = {};
    kitItems.forEach(item => { updated[item.id] = true; });
    setSelectedItems(updated);
  };

  const handleSelectPendingOnly = () => {
    const updated = {};
    kitItems.forEach(item => {
      const isAlready = student.collectedItems?.[item.id]?.isCollected;
      updated[item.id] = !isAlready;
    });
    setSelectedItems(updated);
  };

  const handleSizeChange = (itemId, sizeValue) => {
    setSizes(prev => ({ ...prev, [itemId]: sizeValue }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const itemsToIssue = Object.keys(selectedItems).filter(key => selectedItems[key]);

    if (itemsToIssue.length === 0) {
      alert('Please select at least one item to issue.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      onConfirmIssue(student.id, itemsToIssue, {
        staffName,
        sizes,
        notes: notes.trim() || 'Dispensed at Material Issue Counter'
      });
      setIsSubmitting(false);
      onClose();
    }, 200);
  };

  const handleReset = () => {
    if (window.confirm(`Reset all kit items for ${student.name} back to Pending?`)) {
      onResetKit(student.id, staffName);
      onClose();
    }
  };

  const selectedCount = Object.keys(selectedItems).filter(k => selectedItems[k]).length;

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="modal-container modal-lg" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h3 className="modal-title">
            <Package size={18} />
            <span>Kit Issue &amp; Dispensing Desk</span>
          </h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        {/* Flat Student Summary Banner (No nested gray boxes) */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center', paddingBottom: '14px', marginBottom: '14px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'var(--accent-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '15px', flexShrink: 0 }}>
            {student.name.substring(0, 2).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)' }}>{student.name}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '2px' }}>
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{student.studentId}</span>
              <span>•</span>
              <span>{divisionMeta.shortCode} ({student.grade} - Sec {student.section})</span>
              <span>•</span>
              <span>Roll #{student.rollNumber}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
              {student.voucherCode}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {divisionMeta.counter}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Quick Selection Toolbar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              Select Items to Dispense ({kitItems.length} items):
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11.5px', gap: '4px' }} onClick={handleSelectPendingOnly}>
                <Clock size={12} />
                <span>Select Pending</span>
              </button>
              <button type="button" className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11.5px', gap: '4px' }} onClick={handleSelectAll}>
                <ListChecks size={12} />
                <span>Select All</span>
              </button>
            </div>
          </div>

          {/* Unified Flat Checklist Container (Flattened nested cards into a single list) */}
          <div style={{ 
            border: '1px solid var(--border-color)', 
            borderRadius: '8px', 
            overflow: 'hidden', 
            marginBottom: '16px', 
            maxHeight: '290px', 
            overflowY: 'auto',
            background: '#ffffff'
          }}>
            {kitItems.map((item, idx) => {
              const collectedInfo = student.collectedItems?.[item.id];
              const isAlreadyCollected = collectedInfo?.isCollected;
              const isSelected = Boolean(selectedItems[item.id]);

              return (
                <div 
                  key={item.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 14px',
                    borderBottom: idx < kitItems.length - 1 ? '1px solid var(--border-color)' : 'none',
                    background: isAlreadyCollected ? '#f9fafb' : isSelected ? 'rgba(37,99,235,0.03)' : '#ffffff',
                    transition: 'background-color 0.15s ease'
                  }}
                >
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', flex: 1, margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleItem(item.id)}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--primary)', flexShrink: 0 }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item.name}</strong>
                        {isAlreadyCollected && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: '#16a34a', fontWeight: '700' }}>
                            <CheckCircle2 size={12} />
                            <span>Collected</span>
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{item.description}</div>
                    </div>
                  </label>

                  <div>
                    {item.hasSize ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>Size:</span>
                        <select
                          value={sizes[item.id] || ''}
                          onChange={(e) => handleSizeChange(item.id, e.target.value)}
                          className="form-select"
                          style={{ padding: '4px 8px', fontSize: '12px', width: 'auto', borderRadius: '6px' }}
                          disabled={!isSelected}
                        >
                          {item.sizeOptions?.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>{item.unit}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Grouped Handover Verification Form Fields */}
          <div className="form-grid">
            <div>
              <label className="form-label">Dispensing Staff Member *</label>
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Staff name issuing kit..."
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Collection Remarks / Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Sizing verified, materials intact"
                className="form-input"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="modal-footer-btns">
            {(progress.status === 'COLLECTED' || progress.status === 'PARTIAL') && onResetKit && (
              <button
                type="button"
                className="btn-secondary"
                style={{ color: '#dc2626', borderColor: '#fecaca', background: '#fef2f2', marginRight: 'auto' }}
                onClick={handleReset}
              >
                <RotateCcw size={13} />
                <span>Reset to Pending</span>
              </button>
            )}

            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={isSubmitting || selectedCount === 0}
            >
              <CheckCircle2 size={15} />
              <span>
                {isSubmitting ? 'Dispensing...' : `Confirm & Issue (${selectedCount} ${selectedCount === 1 ? 'Item' : 'Items'})`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
