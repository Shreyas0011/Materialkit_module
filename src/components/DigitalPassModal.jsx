import React, { useEffect } from 'react';
import { 
  Printer, 
  ShieldCheck, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  Clock 
} from 'lucide-react';
import { 
  DIVISION_META, 
  getKitItemsForDivision, 
  calculateStudentKitProgress 
} from '../data/kitConfig';
import PassOtpCard from './PassOtpCard';

export default function DigitalPassModal({ student, isOpen, onClose, catalog }) {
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
      <div className="modal-container" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h3 className="modal-title">
            <ShieldCheck size={18} />
            <span>Student Digital Kit Pass</span>
          </h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={handlePrint}>
              <Printer size={13} />
              <span>Print</span>
            </button>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>
        </div>

        {/* Flat Unified Pass Content (No deep nested cards) */}
        <div>
          {/* Institution Subheader */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              {divisionMeta.institution}
            </div>
            <h4 style={{ margin: '2px 0 0', fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Annual Material Dispensing Pass
            </h4>
          </div>

          {/* Grouped Profile & QR Voucher Code */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            gap: '16px', 
            padding: '14px', 
            borderRadius: '8px', 
            background: 'var(--bg-input)', 
            border: '1px solid var(--border-color)', 
            marginBottom: '14px' 
          }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ 
                width: '46px', 
                height: '46px', 
                borderRadius: '10px', 
                background: 'var(--accent-gradient)', 
                color: 'white', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontWeight: '800', 
                fontSize: '16px',
                flexShrink: 0
              }}>
                {student.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <strong style={{ fontSize: '15px', color: 'var(--text-primary)' }}>{student.name}</strong>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{student.studentId}</span> • {divisionMeta.shortCode} ({student.grade} - Sec {student.section})
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Roll #{student.rollNumber} {student.satsNumber ? `• SATS: ${student.satsNumber}` : ''}
                </div>
              </div>
            </div>

            {/* OTP Authentication Token */}
            <PassOtpCard studentId={student.studentId} voucherCode={student.voucherCode} />
          </div>

          {/* Grouped Location & Hours */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            fontSize: '12px', 
            padding: '8px 12px', 
            borderRadius: '6px', 
            background: '#ffffff', 
            border: '1px solid var(--border-color)', 
            marginBottom: '14px',
            flexWrap: 'wrap',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontWeight: 600 }}>
              <MapPin size={13} style={{ color: 'var(--primary)' }} />
              <span>Counter: <strong>{divisionMeta.counter}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
              <Calendar size={13} style={{ color: 'var(--text-muted)' }} />
              <span>Mon - Sat: 08:30 AM – 04:30 PM</span>
            </div>
          </div>

          {/* Unified Flat Items Checklist */}
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.04em', marginBottom: '8px' }}>
              Authorized Materials ({kitItems.length} items):
            </div>

            <div style={{ 
              border: '1px solid var(--border-color)', 
              borderRadius: '8px', 
              overflow: 'hidden', 
              background: '#ffffff' 
            }}>
              {kitItems.map((item, idx) => {
                const isCollected = student.collectedItems?.[item.id]?.isCollected;
                const sizeChosen = student.collectedItems?.[item.id]?.size || student.preferredSizes?.[item.id];
                return (
                  <div 
                    key={item.id} 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderBottom: idx < kitItems.length - 1 ? '1px solid var(--border-color)' : 'none',
                      background: isCollected ? '#ecfdf5' : '#ffffff'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item.name}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {item.hasSize && sizeChosen ? `Size: ${sizeChosen}` : item.unit}
                      </div>
                    </div>
                    <div>
                      {isCollected ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#16a34a', fontWeight: 700, fontSize: '11.5px' }}>
                          <CheckCircle2 size={13} />
                          <span>COLLECTED</span>
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#2563eb', fontWeight: 700, fontSize: '11.5px' }}>
                          <Clock size={13} />
                          <span>READY</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="modal-footer-btns">
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
