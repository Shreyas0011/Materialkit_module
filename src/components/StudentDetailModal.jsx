import React, { useEffect } from 'react';
import { 
  Printer, 
  CheckCircle2, 
  Clock, 
  Package, 
  Mail, 
  Phone, 
  User,
  Calendar, 
  FileText
} from 'lucide-react';
import { 
  DIVISION_META, 
  getKitItemsForDivision, 
  calculateStudentKitProgress 
} from '../data/kitConfig';

export default function StudentDetailModal({ student, isOpen, onClose, onOpenIssue, catalog }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !student) return null;

  const division = student.division;
  const divisionMeta = DIVISION_META[division] || DIVISION_META.college;
  const kitItems = catalog?.[division] || getKitItemsForDivision(division);
  const progress = calculateStudentKitProgress(student);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay active" onClick={onClose}>
      <div className="modal-container modal-lg" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h3 className="modal-title">
            <FileText size={18} />
            <span>Student Material Distribution Record</span>
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={handlePrint}>
              <Printer size={13} />
              <span>Print Slip</span>
            </button>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>
        </div>

        {/* Unified Flat Student Profile & Contact Header (No nested gray boxes) */}
        <div style={{ padding: '2px 0 12px', borderBottom: '1px solid var(--border-color)', marginBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ 
              width: '50px', 
              height: '50px', 
              borderRadius: '10px', 
              background: 'var(--accent-gradient)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              color: '#fff', 
              fontSize: '18px', 
              fontWeight: '800', 
              flexShrink: 0 
            }}>
              {student.name.substring(0, 2).toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>{student.name}</h3>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{student.studentId}</span>
                <span>•</span>
                <span>{divisionMeta.shortCode} ({student.grade} - Sec {student.section})</span>
                <span>•</span>
                <span>Roll #{student.rollNumber}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Pass Voucher: <strong style={{ color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>{student.voucherCode}</strong> • Counter: <strong>{divisionMeta.counter}</strong>
              </div>
            </div>
          </div>

          {/* Grouped Contact Details in Clean Definition Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', paddingTop: '10px', borderTop: '1px dashed var(--border-color)', fontSize: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
              <Mail size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{student.email || 'student@campus.edu'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
              <Phone size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <span>{student.phone || '+91 98765 43210'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
              <User size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{student.guardianName || 'Guardian'}</span>
            </div>
          </div>
        </div>

        {/* Progress Strip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h4 style={{ margin: 0, fontSize: '12.5px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
            Allocated Kit Items ({progress.collected} of {progress.total} Received)
          </h4>
          <span style={{ fontSize: '12px', fontWeight: 700, color: progress.status === 'COLLECTED' ? '#16a34a' : 'var(--primary)' }}>
            {progress.percentage}% Fulfilled
          </span>
        </div>

        {/* Items Table (Clean, flat rows, no useless category badges) */}
        <div className="directory-table-wrapper" style={{ marginBottom: '16px' }}>
          <table className="directory-table">
            <thead>
              <tr>
                <th style={{ width: '40%' }}>Material Item</th>
                <th style={{ width: '15%' }}>Specification / Size</th>
                <th style={{ width: '20%' }}>Fulfillment Status</th>
                <th style={{ width: '25%' }}>Dispensed By &amp; Remarks</th>
              </tr>
            </thead>
            <tbody>
              {kitItems.map(item => {
                const collected = student.collectedItems?.[item.id];
                const isCollected = collected?.isCollected;
                const sizeRecorded = collected?.size || student.preferredSizes?.[item.id] || (item.hasSize ? 'Standard' : item.unit);

                return (
                  <tr key={item.id}>
                    <td>
                      <strong style={{ fontSize: '13px' }}>{item.name}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.description}</div>
                    </td>
                    <td>
                      {item.hasSize ? (
                        <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '12px' }}>{sizeRecorded}</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{item.unit}</span>
                      )}
                    </td>
                    <td>
                      {isCollected ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#16a34a', fontWeight: 700, fontSize: '12px' }}>
                          <CheckCircle2 size={13} />
                          <span>Collected</span>
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                          <Clock size={13} />
                          <span>Awaiting Issue</span>
                        </span>
                      )}
                    </td>
                    <td>
                      {isCollected ? (
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 600 }}>{collected.issuedBy || 'Store Admin'}</div>
                          {collected.notes && <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>"{collected.notes}"</div>}
                        </div>
                      ) : (
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Pending pickup</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer-btns">
          {progress.status !== 'COLLECTED' && onOpenIssue && (
            <button 
              className="btn-primary"
              style={{ marginRight: 'auto' }}
              onClick={() => {
                onClose();
                onOpenIssue(student);
              }}
            >
              <Package size={14} />
              <span>Open Issue Desk</span>
            </button>
          )}

          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
