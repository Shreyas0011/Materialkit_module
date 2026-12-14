import React, { useState } from 'react';
import { 
  UserCheck, 
  Search, 
  QrCode, 
  Sparkles, 
  Package, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  MapPin,
  ChevronRight
} from 'lucide-react';
import StatsOverview from '../components/StatsOverview';
import StudentTable from '../components/StudentTable';
import IssueKitModal from '../components/IssueKitModal';
import StudentDetailModal from '../components/StudentDetailModal';
import DigitalPassModal from '../components/DigitalPassModal';
import { calculateStudentKitProgress } from '../data/kitConfig';

export default function AdminPortal({
  currentUser,
  students,
  inventory,
  onIssueKit,
  onResetKit
}) {
  const [activeIssueStudent, setActiveIssueStudent] = useState(null);
  const [activeDetailStudent, setActiveDetailStudent] = useState(null);
  const [activePassStudent, setActivePassStudent] = useState(null);

  // Quick lookup input
  const [quickSearch, setQuickSearch] = useState('');
  const [lookupError, setLookupError] = useState('');

  const handleQuickLookup = (e) => {
    e.preventDefault();
    setLookupError('');
    const query = quickSearch.trim().toLowerCase();
    if (!query) return;

    const matched = students.find(s => 
      s.voucherCode?.toLowerCase() === query ||
      s.studentId?.toLowerCase() === query ||
      s.satsNumber?.toLowerCase() === query ||
      s.name?.toLowerCase().includes(query)
    );

    if (matched) {
      setActiveIssueStudent(matched);
      setQuickSearch('');
    } else {
      setLookupError(`No student record matched "${quickSearch}". Please check the Voucher Code or Student ID.`);
    }
  };

  return (
    <div className="dashboard-content-container">
      {/* Admin Counter Hero */}
      <div className="dashboard-hero-banner admin-hero-theme">
        <div className="hero-left">
          <div className="hero-shield-pill admin-pill">
            <UserCheck size={16} />
            <span>MATERIAL ISSUE & DISTRIBUTION DESK</span>
          </div>
          <h1 className="hero-main-title">
            Counter Dispensing Portal
          </h1>
          <p className="hero-description">
            Logged in as <strong>{currentUser?.name || 'Counter Staff'}</strong> ({currentUser?.department || 'Stores'}).
            Scan student digital vouchers, select appropriate uniform/shoe/shirt sizes, and confirm collection.
          </p>

          {/* Quick Scanner / Lookup Bar */}
          <form onSubmit={handleQuickLookup} className="counter-quick-lookup-box">
            <div className="lookup-input-wrap">
              <QrCode size={20} className="lookup-icon" />
              <input
                type="text"
                placeholder="Scan / Type Pass Voucher (e.g. KIT-SCH-4921) or Student ID..."
                value={quickSearch}
                onChange={(e) => {
                  setQuickSearch(e.target.value);
                  setLookupError('');
                }}
                className="lookup-text-input"
              />
              <button type="submit" className="btn btn-lookup-submit">
                <span>Fast Issue</span>
                <ChevronRight size={16} />
              </button>
            </div>
            {lookupError && (
              <div className="lookup-error-message">
                <AlertCircle size={14} className="mr-1" />
                <span>{lookupError}</span>
              </div>
            )}
          </form>
        </div>

        <div className="hero-right hidden-mobile">
          <div className="counter-station-card">
            <div className="station-card-title">
              <MapPin size={16} className="text-blue-500 mr-1" />
              <span>Counter Assigned Rules:</span>
            </div>
            <div className="station-meta-item">
              <span className="station-label">School Desk:</span>
              <span className="station-val">5 items (Bag, Books, Uniform, Shoes, Socks)</span>
            </div>
            <div className="station-meta-item">
              <span className="station-label">PU Desk:</span>
              <span className="station-val">3 items (Shirt, Bag, Books)</span>
            </div>
            <div className="station-meta-item">
              <span className="station-label">Degree Desk:</span>
              <span className="station-val">2 items (Bag, Calculator)</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <StatsOverview students={students} inventory={inventory} activeDivision="all" />

      {/* Student List & Counter Queue */}
      <StudentTable
        students={students}
        currentUser={currentUser}
        onIssueKit={(student) => setActiveIssueStudent(student)}
        onViewStudent={(student) => setActiveDetailStudent(student)}
        onViewPass={(student) => setActivePassStudent(student)}
      />

      {/* Modals */}
      <IssueKitModal
        isOpen={Boolean(activeIssueStudent)}
        student={activeIssueStudent}
        currentUser={currentUser}
        onClose={() => setActiveIssueStudent(null)}
        onConfirmIssue={onIssueKit}
        onResetKit={onResetKit}
      />

      <StudentDetailModal
        isOpen={Boolean(activeDetailStudent)}
        student={activeDetailStudent}
        onClose={() => setActiveDetailStudent(null)}
        onOpenIssue={(student) => setActiveIssueStudent(student)}
      />

      <DigitalPassModal
        isOpen={Boolean(activePassStudent)}
        student={activePassStudent}
        onClose={() => setActivePassStudent(null)}
      />
    </div>
  );
}

