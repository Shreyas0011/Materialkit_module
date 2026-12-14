import React, { useState } from 'react';
import { 
  GraduationCap, 
  QrCode, 
  Printer, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Package, 
  Shirt, 
  Backpack, 
  BookOpen, 
  Footprints, 
  Calculator, 
  Info,
  Calendar,
  Sparkles
} from 'lucide-react';
import { 
  DIVISION_META, 
  getKitItemsForDivision, 
  calculateStudentKitProgress 
} from '../data/kitConfig';
import DigitalPassModal from '../components/DigitalPassModal';
import StudentDetailModal from '../components/StudentDetailModal';

export default function StudentPortal({
  currentUser,
  students,
  onSwitchStudent
}) {
  // Find current student object or fallback to first student matching division
  const student = students.find(s => 
    s.studentId === currentUser?.studentId || 
    s.email === currentUser?.email
  ) || students[0];

  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  if (!student) {
    return (
      <div className="student-portal-empty">
        <AlertCircle size={32} className="text-amber-500 mb-2" />
        <h3>No Student Profile Found</h3>
        <p>Please select another student or switch view from top navigation.</p>
      </div>
    );
  }

  const division = student.division;
  const divisionMeta = DIVISION_META[division] || DIVISION_META.college;
  const kitItems = getKitItemsForDivision(division);
  const progress = calculateStudentKitProgress(student);

  const getItemIcon = (iconName) => {
    switch (iconName) {
      case 'Shirt':
        return <Shirt size={22} className="text-blue-600" />;
      case 'Backpack':
        return <Backpack size={22} className="text-purple-600" />;
      case 'BookOpen':
        return <BookOpen size={22} className="text-amber-600" />;
      case 'Footprints':
        return <Footprints size={22} className="text-emerald-600" />;
      case 'Calculator':
        return <Calculator size={22} className="text-indigo-600" />;
      default:
        return <Package size={22} className="text-slate-600" />;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="dashboard-content-container">
      {/* Student Profile & Pass Hero */}
      <div className="dashboard-hero-banner student-hero-theme">
        <div className="hero-left">
          <h1 className="hero-main-title">
            Welcome, {student.name}
          </h1>
          <p className="hero-description">
            Your material and uniform collection entitlement for {divisionMeta.institution}. 
            Present your pass voucher below at the designated campus counter to receive your complete kit.
          </p>

          <div className="hero-action-buttons">
            <button className="btn btn-white-hero" onClick={() => setIsPassModalOpen(true)}>
              <QrCode size={16} />
              <span>Open Digital Pass</span>
            </button>
            <button className="btn btn-hero-secondary" onClick={handlePrint}>
              <Printer size={16} />
              <span>Print Slip</span>
            </button>
            <button className="btn btn-hero-secondary" onClick={() => setIsDetailModalOpen(true)}>
              <Info size={16} />
              <span>View Full File</span>
            </button>
          </div>
        </div>

        {/* Quick Demo Switcher if user wants to see other division perspectives */}
        <div className="hero-right hidden-mobile">
          <div className="student-quick-switch-card">
            <div className="quick-switch-title">Preview Another Student:</div>
            <div className="quick-student-list">
              {students.slice(0, 5).map(s => (
                <button
                  key={s.id}
                  onClick={() => onSwitchStudent && onSwitchStudent(s)}
                  className={`switch-student-chip ${s.id === student.id ? 'active' : ''}`}
                >
                  <span className={`chip-division-indicator div-${s.division}`}></span>
                  <span className="chip-name">{s.name}</span>
                  <span className="chip-div">({s.division.toUpperCase()})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress & Counter Info Grid */}
      <div className="student-meta-summary-grid">
        {/* Progress Card */}
        <div className="summary-status-box">
          <div className="status-box-header">
            <div>
              <div className="box-title">Kit Collection Status</div>
              <div className="box-subtitle">
                {progress.collected} of {progress.total} items received
              </div>
            </div>
            <div className="status-large-badge">
              {progress.status === 'COLLECTED' ? (
                <span className="badge-collected-pill">
                  <CheckCircle size={15} /> All Collected
                </span>
              ) : progress.status === 'PARTIAL' ? (
                <span className="badge-partial-pill">
                  <Clock size={15} /> Partially Collected
                </span>
              ) : (
                <span className="badge-pending-pill">
                  <Clock size={15} /> Ready for Pickup
                </span>
              )}
            </div>
          </div>

          <div className="student-progress-rail">
            <div 
              className={`student-progress-bar ${progress.status === 'COLLECTED' ? 'bar-success' : 'bar-primary'}`}
              style={{ width: `${progress.percentage}%` }}
            ></div>
          </div>
          <div className="progress-percentage-caption">
            <span>Progress: <strong>{progress.percentage}%</strong></span>
            <span>{progress.pending} item{progress.pending === 1 ? '' : 's'} remaining</span>
          </div>
        </div>

        {/* Counter & Voucher Card */}
        <div className="summary-counter-box">
          <div className="counter-detail-item">
            <MapPin size={20} className="text-indigo-600 mr-2.5 shrink-0" />
            <div>
              <div className="counter-item-heading">Collection Counter Location</div>
              <div className="counter-item-text">{divisionMeta.counter}</div>
            </div>
          </div>

          <div className="counter-detail-item mt-3">
            <Clock size={20} className="text-indigo-600 mr-2.5 shrink-0" />
            <div>
              <div className="counter-item-heading">Operational Hours</div>
              <div className="counter-item-text">Monday to Saturday: 8:30 AM – 4:30 PM</div>
            </div>
          </div>

          <div className="voucher-highlight-banner mt-3">
            <span className="voucher-heading">Your Authorization Code:</span>
            <span className="voucher-code-big">{student.voucherCode}</span>
          </div>
        </div>
      </div>

      {/* Division Kit Matrix - Items Checklist */}
      <div className="student-kit-section">
        <div className="section-header-row">
          <div>
            <h2 className="section-main-title">
              Required Kit Items for {divisionMeta.name} ({divisionMeta.shortCode})
            </h2>
            <p className="section-sub-title">
              Materials allocated to you based on institutional policy:
            </p>
          </div>
        </div>

        <div className="student-kit-items-grid">
          {kitItems.map((item, index) => {
            const collected = student.collectedItems?.[item.id];
            const isCollected = collected?.isCollected;
            const sizeRecorded = collected?.size || student.preferredSizes?.[item.id];

            return (
              <div 
                key={item.id} 
                className={`student-item-card ${isCollected ? 'card-collected' : 'card-pending'}`}
              >
                <div className="item-card-header">
                  <div className="item-icon-circle">
                    {getItemIcon(item.iconName)}
                  </div>
                  <div className="item-status-pill-wrap">
                    {isCollected ? (
                      <span className="item-status-tag tag-success">
                        <CheckCircle size={12} className="mr-1" />
                        Collected
                      </span>
                    ) : (
                      <span className="item-status-tag tag-pending">
                        <Clock size={12} className="mr-1" />
                        Pending Pickup
                      </span>
                    )}
                  </div>
                </div>

                <div className="item-card-body">
                  <h3 className="item-card-title">{item.name}</h3>
                  <p className="item-card-description">{item.description}</p>

                  <div className="item-spec-list">
                    <div className="spec-row">
                      <span className="spec-label">Unit:</span>
                      <span className="spec-val">{item.unit}</span>
                    </div>
                    {item.hasSize && (
                      <div className="spec-row">
                        <span className="spec-label">{item.sizeLabel || 'Size'}:</span>
                        <span className="spec-val font-semibold text-indigo-700">
                          {sizeRecorded || item.defaultSize}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="item-card-footer">
                  {isCollected ? (
                    <div className="item-footer-collected">
                      <div className="footer-collected-date">
                        Collected on {new Date(collected.collectedAt).toLocaleDateString('en-GB')}
                      </div>
                      <div className="footer-collected-staff">
                        Dispensed by: {collected.issuedBy}
                      </div>
                    </div>
                  ) : (
                    <div className="item-footer-pending">
                      <span>Available for collection at {divisionMeta.shortCode} desk</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Instructions Card */}
      <div className="instructions-footer-card">
        <div className="inst-header">
          <Info size={18} className="text-blue-600 mr-2" />
          <span className="inst-title">Important Guidelines for Kit Collection</span>
        </div>
        <div className="inst-grid">
          <div className="inst-item">
            <span className="inst-num">1</span>
            <span className="inst-text">Show your Digital Pass Voucher ({student.voucherCode}) along with your physical Student ID card.</span>
          </div>
          <div className="inst-item">
            <span className="inst-num">2</span>
            <span className="inst-text">Inspect sizes and completeness of materials at the distribution counter before leaving.</span>
          </div>
          <div className="inst-item">
            <span className="inst-num">3</span>
            <span className="inst-text">For uniform size replacement or exchange, consult the counter within 48 hours with tags attached.</span>
          </div>
        </div>
      </div>

      {/* Modals */}
      <DigitalPassModal
        isOpen={isPassModalOpen}
        student={student}
        onClose={() => setIsPassModalOpen(false)}
      />

      <StudentDetailModal
        isOpen={isDetailModalOpen}
        student={student}
        onClose={() => setIsDetailModalOpen(false)}
      />
    </div>
  );
}

