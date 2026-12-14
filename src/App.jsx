import React, { useState, useMemo } from 'react';
import { 
  Package, 
  ShieldCheck, 
  UserCheck, 
  GraduationCap, 
  RotateCcw, 
  Home, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Boxes, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  QrCode, 
  Eye, 
  Edit3, 
  Trash2, 
  Layers, 
  History, 
  Printer, 
  ChevronRight,
  LogOut,
  Menu,
  Sparkles,
  MapPin,
  Calendar
} from 'lucide-react';

import { 
  getStudents, 
  getInventory, 
  getAuditLogs, 
  issueStudentItems, 
  resetStudentKit, 
  addStudent, 
  updateStudent, 
  deleteStudent, 
  adjustInventoryItem, 
  resetToDefaults 
} from './services/storageService';

import { 
  DIVISION_META, 
  KIT_ITEMS_CATALOG, 
  getKitItemsForDivision, 
  calculateStudentKitProgress 
} from './data/kitConfig';

import LoginPage from './pages/LoginPage';
import IssueKitModal from './components/IssueKitModal';
import StudentDetailModal from './components/StudentDetailModal';
import DigitalPassModal from './components/DigitalPassModal';
import AddEditStudentModal from './components/AddEditStudentModal';
import InventoryModal from './components/InventoryModal';

import './App.css';

const AUTH_STORAGE_KEY = 'overall360_kit_auth_session_v1';

export default function App() {
  // Auth Session State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });

  // Global Data State
  const [students, setStudents] = useState(() => getStudents());
  const [inventory, setInventory] = useState(() => getInventory());
  const [auditLogs, setAuditLogs] = useState(() => getAuditLogs());

  // UI Navigation State
  const [activeNav, setActiveNav] = useState('cohort'); // 'cohort' | 'desk' | 'inventory' | 'audit' | 'pass'
  const [selectedDivisionTab, setSelectedDivisionTab] = useState('all'); // 'all' | 'school' | 'college' | 'degree'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Table Filter & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fast Desk Search State
  const [deskQuery, setDeskQuery] = useState('');
  const [deskLookupError, setDeskLookupError] = useState('');

  // Modals State
  const [activeIssueStudent, setActiveIssueStudent] = useState(null);
  const [activeDetailStudent, setActiveDetailStudent] = useState(null);
  const [activePassStudent, setActivePassStudent] = useState(null);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);

  // Toast Helper
  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Login Handler
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch (e) {}
    
    if (user.role === 'student') {
      setActiveNav('pass');
    } else if (user.role === 'admin') {
      setActiveNav('desk');
    } else {
      setActiveNav('cohort');
    }
    showToast(`Signed in as ${user.name} (${user.role.toUpperCase()})`, 'success');
  };

  // Logout Handler
  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {}
    showToast('Signed out successfully.', 'info');
  };

  // Kit Issuance
  const handleIssueKit = (studentId, itemIds, options) => {
    try {
      const res = issueStudentItems(studentId, itemIds, options);
      setStudents(getStudents());
      setInventory(getInventory());
      setAuditLogs(getAuditLogs());
      showToast(`Dispensed ${itemIds.length} item(s) to ${res.student.name}`, 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error issuing items', 'error');
    }
  };

  // Kit Reset
  const handleResetKit = (studentId, staffName) => {
    try {
      const updated = resetStudentKit(studentId, staffName);
      setStudents(getStudents());
      setInventory(getInventory());
      setAuditLogs(getAuditLogs());
      showToast(`Kit items reset to pending for ${updated.name}`, 'info');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error resetting kit', 'error');
    }
  };

  // Add / Edit Student
  const handleSaveStudent = (data, studentId) => {
    try {
      if (studentId) {
        const updated = updateStudent(studentId, data);
        showToast(`Student ${updated.name} updated.`, 'success');
      } else {
        const created = addStudent(data);
        showToast(`Student ${created.name} successfully enrolled!`, 'success');
      }
      setStudents(getStudents());
      setAuditLogs(getAuditLogs());
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error saving student record', 'error');
    }
  };

  // Delete Student
  const handleDeleteStudent = (student) => {
    if (window.confirm(`Delete record for ${student.name} (${student.studentId})?`)) {
      deleteStudent(student.id);
      setStudents(getStudents());
      setAuditLogs(getAuditLogs());
      showToast(`Student ${student.name} deleted.`, 'info');
    }
  };

  // Inventory Stock Adjustment
  const handleUpdateStock = (division, itemId, totalStock, reserved) => {
    adjustInventoryItem(division, itemId, totalStock, reserved);
    setInventory(getInventory());
    setAuditLogs(getAuditLogs());
    showToast(`Stock updated for ${division.toUpperCase()} - ${itemId}`, 'success');
  };

  // Reset Demo Data
  const handleResetData = () => {
    if (window.confirm('Reset all material distribution records to default demo data?')) {
      const res = resetToDefaults();
      setStudents(res.students);
      setInventory(res.inventory);
      setAuditLogs(getAuditLogs());
      showToast('All demo records reset to default state.', 'info');
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      'Student ID',
      'Name',
      'Division',
      'Grade',
      'Section',
      'Roll Number',
      'SATS Number',
      'Voucher Code',
      'Status',
      'Items Claimed',
      'Total Required Items'
    ];

    const rows = students.map(s => {
      const prog = calculateStudentKitProgress(s);
      return [
        `"${s.studentId}"`,
        `"${s.name}"`,
        `"${s.division.toUpperCase()}"`,
        `"${s.grade}"`,
        `"${s.section}"`,
        `"${s.rollNumber}"`,
        `"${s.satsNumber || ''}"`,
        `"${s.voucherCode}"`,
        `"${prog.status}"`,
        prog.collected,
        prog.total
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `material_distribution_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fast Desk Lookup
  const handleDeskLookup = (e) => {
    e.preventDefault();
    setDeskLookupError('');
    const query = deskQuery.trim().toLowerCase();
    if (!query) return;

    const matched = students.find(s => 
      s.voucherCode?.toLowerCase() === query ||
      s.studentId?.toLowerCase() === query ||
      s.satsNumber?.toLowerCase() === query ||
      s.name?.toLowerCase().includes(query)
    );

    if (matched) {
      setActiveIssueStudent(matched);
      setDeskQuery('');
    } else {
      setDeskLookupError(`No student record matched "${deskQuery}". Check Student ID or Voucher Code.`);
    }
  };

  // Filtered Students List
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Division tab filter
      if (selectedDivisionTab !== 'all' && student.division !== selectedDivisionTab) return false;

      // Status filter
      const prog = calculateStudentKitProgress(student);
      if (statusFilter !== 'all' && prog.status !== statusFilter) return false;

      // Search term
      if (searchTerm.trim() !== '') {
        const q = searchTerm.toLowerCase();
        const matchesName = student.name?.toLowerCase().includes(q);
        const matchesId = student.studentId?.toLowerCase().includes(q);
        const matchesSats = student.satsNumber?.toLowerCase().includes(q);
        const matchesVoucher = student.voucherCode?.toLowerCase().includes(q);
        const matchesGrade = student.grade?.toLowerCase().includes(q);
        return matchesName || matchesId || matchesSats || matchesVoucher || matchesGrade;
      }

      return true;
    });
  }, [students, selectedDivisionTab, statusFilter, searchTerm]);

  // Overall Metrics Calculation
  const totalStudents = students.length;
  let collectedCount = 0;
  let partialCount = 0;
  let pendingCount = 0;

  students.forEach(s => {
    const prog = calculateStudentKitProgress(s);
    if (prog.status === 'COLLECTED') collectedCount++;
    else if (prog.status === 'PARTIAL') partialCount++;
    else pendingCount++;
  });

  let totalBufferStock = 0;
  if (inventory) {
    Object.values(inventory).forEach(divObj => {
      Object.values(divObj).forEach(itm => {
        totalBufferStock += Number(itm.totalStock || 0);
      });
    });
  }

  // Active student profile for student view
  const currentStudentProfile = students.find(s => 
    s.studentId === currentUser?.studentId || 
    s.email === currentUser?.email
  ) || students[0];

  // -------------------------------------------------------------------------
  // IF NOT LOGGED IN, RENDER CLEAN LOGIN SCREEN
  // -------------------------------------------------------------------------
  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // -------------------------------------------------------------------------
  // AUTHENTICATED CLEAN DASHBOARD
  // -------------------------------------------------------------------------
  return (
    <div className="dashboard-layout">
      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="toast-container">
          <div className={`portal-toast toast-${toastMessage.type}`}>
            <span>{toastMessage.message}</span>
          </div>
        </div>
      )}

      {/* Mobile Top Bar */}
      <div className="mobile-top-bar">
        <button 
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Menu size={20} />
        </button>
        <div className="mobile-top-bar-brand">
          <Package size={18} />
          <span>Material Distribution</span>
        </div>
      </div>

      {/* Sidebar Backdrop for Mobile */}
      <div 
        className={`sidebar-backdrop ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      ></div>

      {/* =========================================================================
         LEFT SIDEBAR (CLEAN, MINIMALIST, ORGANIZED)
         ========================================================================= */}
      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-brand">
          <div className="brand-icon-box">
            <Package size={18} />
          </div>
          <span>Transcend Stores</span>
        </div>

        {/* User Profile Card */}
        <div className="sidebar-profile">
          <div className="profile-avatar">
            {currentUser?.avatar || currentUser?.name?.substring(0, 2).toUpperCase() || 'US'}
          </div>
          <div className="profile-info">
            <span className="profile-name">{currentUser?.name}</span>
            <span className="profile-role-badge">
              {currentUser?.role === 'superadmin' ? <ShieldCheck size={13} /> : currentUser?.role === 'admin' ? <UserCheck size={13} /> : <GraduationCap size={13} />}
              <span>{currentUser?.roleLabel || currentUser?.role?.toUpperCase()}</span>
            </span>
          </div>
        </div>

        {/* Clean Sidebar Nav */}
        <nav className="sidebar-nav">
          {currentUser?.role !== 'student' && (
            <>
              <button 
                className={`nav-item ${activeNav === 'cohort' ? 'active' : ''}`}
                onClick={() => { setActiveNav('cohort'); setMobileMenuOpen(false); }}
              >
                <div className="nav-item-left">
                  <Layers size={17} />
                  <span>Cohort Directory</span>
                </div>
                <span className="nav-count-badge">{students.length}</span>
              </button>

              <button 
                className={`nav-item ${activeNav === 'desk' ? 'active' : ''}`}
                onClick={() => { setActiveNav('desk'); setMobileMenuOpen(false); }}
              >
                <div className="nav-item-left">
                  <UserCheck size={17} />
                  <span>Counter Issue Desk</span>
                </div>
              </button>

              <button 
                className={`nav-item ${activeNav === 'inventory' ? 'active' : ''}`}
                onClick={() => { setActiveNav('inventory'); setMobileMenuOpen(false); }}
              >
                <div className="nav-item-left">
                  <Boxes size={17} />
                  <span>Central Inventory</span>
                </div>
                <span className="nav-count-badge">{totalBufferStock}</span>
              </button>
            </>
          )}

          <button 
            className={`nav-item ${activeNav === 'pass' ? 'active' : ''}`}
            onClick={() => { setActiveNav('pass'); setMobileMenuOpen(false); }}
          >
            <div className="nav-item-left">
              <QrCode size={17} />
              <span>{currentUser?.role === 'student' ? 'My Digital Pass' : 'Student Pass Preview'}</span>
            </div>
          </button>

          {currentUser?.role !== 'student' && (
            <button 
              className={`nav-item ${activeNav === 'audit' ? 'active' : ''}`}
              onClick={() => { setActiveNav('audit'); setMobileMenuOpen(false); }}
            >
              <div className="nav-item-left">
                <History size={17} />
                <span>Audit History</span>
              </div>
            </button>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <button className="btn-sidebar-secondary" onClick={handleResetData} title="Reset demo data">
            <RotateCcw size={13} />
            <span>Reset Demo Data</span>
          </button>

          <button className="btn-logout" onClick={handleLogout} title="Sign Out">
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* =========================================================================
         MAIN CONTENT AREA
         ========================================================================= */}
      <main className="main-content">
        {/* Header Container */}
        <header className="header-container">
          <div className="header-title-section">
            <h1>
              {activeNav === 'desk' ? 'Counter Dispensing & Rapid Scanner' :
               activeNav === 'inventory' ? 'Central Warehouse Inventory' :
               activeNav === 'audit' ? 'Distribution Transaction Logs' :
               activeNav === 'pass' ? 'Student Digital Collection Pass' :
               'Student Kit Distribution & Fulfillment'}
            </h1>
            <p>Overall360 Educational Materials &amp; Uniform Management • Academic Year 2026-2027</p>
          </div>

          <div className="header-actions-row">
            {currentUser?.role === 'superadmin' && (
              <button 
                className="btn-primary" 
                onClick={() => { setStudentToEdit(null); setIsAddEditOpen(true); }}
              >
                <Plus size={15} />
                <span>Enroll Student</span>
              </button>
            )}

            {currentUser?.role !== 'student' && (
              <button 
                className="btn-secondary" 
                onClick={handleExportCSV}
              >
                <Download size={15} />
                <span>Export CSV</span>
              </button>
            )}

            {currentUser?.role !== 'student' && activeNav !== 'desk' && (
              <button 
                className="btn-primary"
                onClick={() => setActiveNav('desk')}
              >
                <UserCheck size={15} />
                <span>Counter Desk</span>
              </button>
            )}

            {currentUser?.role === 'student' && (
              <button 
                className="btn-secondary" 
                onClick={() => window.print()}
              >
                <Printer size={15} />
                <span>Print Pass</span>
              </button>
            )}
          </div>
        </header>

        {/* Minimalist 4-Card Stats Grid (For Staff) or Student Overview Banner (For Students) */}
        {currentUser?.role === 'student' ? (
          (() => {
            const studentProg = calculateStudentKitProgress(currentStudentProfile);
            const divMeta = DIVISION_META[currentStudentProfile.division] || DIVISION_META.college;
            return (
              <div style={{ 
                background: '#ffffff', 
                border: '1px solid var(--border-color)', 
                borderRadius: '12px', 
                padding: '16px 20px', 
                marginBottom: '20px',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                  <div>
                    <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                      Welcome, {currentStudentProfile.name}
                    </h2>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                      {divMeta.institution} • {currentStudentProfile.grade} (Sec {currentStudentProfile.section}) • Roll #{currentStudentProfile.rollNumber}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ padding: '5px 10px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '12px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Pass Voucher: </span>
                      <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>{currentStudentProfile.voucherCode}</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                  <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                      <span>Collection: {studentProg.status === 'COLLECTED' ? 'All Items Collected' : `${studentProg.collected} of ${studentProg.total} Items Received`}</span>
                      <span style={{ color: studentProg.status === 'COLLECTED' ? '#16a34a' : 'var(--primary)', fontWeight: 700 }}>{studentProg.percentage}%</span>
                    </div>
                    <div className="table-progress-bar-track" style={{ height: '6px' }}>
                      <div className={`table-progress-bar-fill ${studentProg.status === 'COLLECTED' ? 'fill-complete' : studentProg.status === 'PARTIAL' ? 'fill-partial' : 'fill-pending'}`} style={{ width: `${studentProg.percentage}%` }}></div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <MapPin size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{divMeta.counter}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Mon - Sat: 08:30 AM – 04:30 PM</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon primary">
                <Layers size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Total Enrolled</span>
                <span className="stat-value">{totalStudents}</span>
                <span className="stat-subtext">3 Divisions</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon success">
                <CheckCircle2 size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Fully Collected</span>
                <span className="stat-value" style={{ color: '#16a34a' }}>{collectedCount}</span>
                <span className="stat-subtext">
                  {totalStudents > 0 ? Math.round((collectedCount / totalStudents) * 100) : 0}% Fulfillment
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon warning">
                <Clock size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">In-Progress / Partial</span>
                <span className="stat-value" style={{ color: '#f59e0b' }}>{partialCount}</span>
                <span className="stat-subtext">{pendingCount} Pending</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple">
                <Boxes size={22} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Stores Inventory</span>
                <span className="stat-value" style={{ color: '#7c3aed' }}>{totalBufferStock}</span>
                <span className="stat-subtext">Units in Stock</span>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
           ACTIVE VIEW CONTENT
           ========================================================================= */}

        {/* VIEW 1: COHORT DIRECTORY */}
        {activeNav === 'cohort' && (
          <div className="dashboard-panel">
            {/* Grouped Division Tabs & Search Toolbar */}
            <div className="panel-header" style={{ marginBottom: '14px' }}>
              <div className="segmented-division-bar">
                <button 
                  className={`seg-tab-btn ${selectedDivisionTab === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedDivisionTab('all')}
                >
                  <span>All Students</span>
                  <span className="seg-badge">{students.length}</span>
                </button>

                <button 
                  className={`seg-tab-btn ${selectedDivisionTab === 'school' ? 'active' : ''}`}
                  onClick={() => setSelectedDivisionTab('school')}
                >
                  <span>School (TGIS)</span>
                  <span className="seg-badge">{students.filter(s => s.division === 'school').length}</span>
                </button>

                <button 
                  className={`seg-tab-btn ${selectedDivisionTab === 'college' ? 'active' : ''}`}
                  onClick={() => setSelectedDivisionTab('college')}
                >
                  <span>PU College (TPU)</span>
                  <span className="seg-badge">{students.filter(s => s.division === 'college').length}</span>
                </button>

                <button 
                  className={`seg-tab-btn ${selectedDivisionTab === 'degree' ? 'active' : ''}`}
                  onClick={() => setSelectedDivisionTab('degree')}
                >
                  <span>Degree (TDC)</span>
                  <span className="seg-badge">{students.filter(s => s.division === 'degree').length}</span>
                </button>
              </div>

              {/* Grouped Search & Status Filters */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="search-input-wrapper" style={{ width: '280px', height: '36px' }}>
                  <Search size={14} />
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search name, ID or voucher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <select
                  className="filter-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{ height: '36px' }}
                >
                  <option value="all">All Statuses</option>
                  <option value="COLLECTED">Fully Collected</option>
                  <option value="PARTIAL">Partially Collected</option>
                  <option value="PENDING">Pending Issue</option>
                </select>
              </div>
            </div>

            {/* Clean Directory Table */}
            <div className="directory-table-wrapper">
              <table className="directory-table">
                <thead>
                  <tr>
                    <th style={{ width: '28%' }}>Student Profile</th>
                    <th style={{ width: '22%' }}>Division &amp; Class</th>
                    <th style={{ width: '24%' }}>Kit Fulfillment</th>
                    <th style={{ width: '12%' }}>Status</th>
                    <th style={{ width: '14%', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                        No student records match the search or filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map(student => {
                      const prog = calculateStudentKitProgress(student);

                      return (
                        <tr key={student.id}>
                          {/* Student Profile */}
                          <td>
                            <div className="student-avatar-cell">
                              <div className="student-table-avatar">
                                {student.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="student-table-name">{student.name}</div>
                                <div className="student-table-sub">
                                  <span>{student.studentId}</span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Division & Class */}
                          <td>
                            <span className={`division-table-badge badge-div-${student.division}`}>
                              {DIVISION_META[student.division]?.shortCode}
                            </span>
                            <div className="table-sub-detail">
                              {student.grade} - Sec {student.section}
                            </div>
                          </td>

                          {/* Clean Kit Progress Bar */}
                          <td>
                            <div className="table-progress-box">
                              <div className="table-progress-bar-track">
                                <div 
                                  className={`table-progress-bar-fill ${prog.status === 'COLLECTED' ? 'fill-complete' : prog.status === 'PARTIAL' ? 'fill-partial' : 'fill-pending'}`}
                                  style={{ width: `${prog.percentage}%` }}
                                ></div>
                              </div>
                              <div className="table-progress-caption">
                                <span>{prog.collected} of {prog.total} items</span>
                                <span>{prog.percentage}%</span>
                              </div>
                            </div>
                          </td>

                          {/* Status with Real Lucide Icons (Replaced dots/empty badges) */}
                          <td>
                            {prog.status === 'COLLECTED' ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#16a34a', fontWeight: 700, fontSize: '12px' }}>
                                <CheckCircle2 size={13} />
                                <span>Complete</span>
                              </span>
                            ) : prog.status === 'PARTIAL' ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#d97706', fontWeight: 700, fontSize: '12px' }}>
                                <Clock size={13} />
                                <span>Partial</span>
                              </span>
                            ) : (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--text-muted)', fontSize: '12px' }}>
                                <Clock size={13} />
                                <span>Pending</span>
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td style={{ textAlign: 'right' }}>
                            <div className="table-action-btns" style={{ justifyContent: 'flex-end' }}>
                              <button
                                className={`table-btn ${prog.status === 'COLLECTED' ? 'btn-issue-done' : 'btn-issue'}`}
                                onClick={() => setActiveIssueStudent(student)}
                              >
                                <span>{prog.status === 'COLLECTED' ? 'Fulfilled' : 'Issue Kit'}</span>
                              </button>

                              <button
                                className="table-btn"
                                onClick={() => setActiveDetailStudent(student)}
                                title="View Record"
                              >
                                <Eye size={13} />
                              </button>

                              {currentUser?.role === 'superadmin' && (
                                <>
                                  <button
                                    className="table-btn"
                                    onClick={() => { setStudentToEdit(student); setIsAddEditOpen(true); }}
                                    title="Edit student"
                                  >
                                    <Edit3 size={13} />
                                  </button>
                                  <button
                                    className="table-btn btn-delete"
                                    onClick={() => handleDeleteStudent(student)}
                                    title="Delete student"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 2: FAST COUNTER ISSUE DESK */}
        {activeNav === 'desk' && (
          <div className="dashboard-panel">
            <div className="panel-header" style={{ marginBottom: '14px' }}>
              <div>
                <h2 className="panel-title">
                  <UserCheck size={18} />
                  <span>Rapid Voucher Scanner &amp; Dispensing Counter</span>
                </h2>
                <p style={{ margin: '3px 0 0', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                  Scan pass voucher or enter Student ID for rapid counter dispensing.
                </p>
              </div>
            </div>

            {/* Flattened Quick Lookup Bar (No nested card container) */}
            <form onSubmit={handleDeskLookup} style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
              <div className="search-input-wrapper" style={{ height: '42px', flex: 1 }}>
                <QrCode size={16} />
                <input
                  type="text"
                  placeholder="Scan / Type Voucher Code (e.g. KIT-SCH-4921) or Student ID..."
                  value={deskQuery}
                  onChange={(e) => { setDeskQuery(e.target.value); setDeskLookupError(''); }}
                  className="search-input"
                  style={{ fontSize: '13.5px' }}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ height: '42px', padding: '0 18px' }}>
                <span>Lookup Student</span>
                <ChevronRight size={15} />
              </button>
            </form>
            {deskLookupError && (
              <div style={{ color: '#dc2626', fontSize: '12.5px', marginTop: '-10px', marginBottom: '14px', fontWeight: 600 }}>
                {deskLookupError}
              </div>
            )}

            {/* Students Waiting for Materials Queue */}
            <div className="directory-table-wrapper">
              <table className="directory-table">
                <thead>
                  <tr>
                    <th>Student Profile</th>
                    <th>Division</th>
                    <th>Pickup Counter</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.filter(s => calculateStudentKitProgress(s).status !== 'COLLECTED').map(student => {
                    const prog = calculateStudentKitProgress(student);
                    return (
                      <tr key={student.id}>
                        <td>
                          <strong style={{ fontSize: '13px' }}>{student.name}</strong>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                            {student.studentId} • <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 600 }}>{student.voucherCode}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`division-table-badge badge-div-${student.division}`}>
                            {DIVISION_META[student.division]?.shortCode}
                          </span>
                        </td>
                        <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {DIVISION_META[student.division]?.counter}
                        </td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: prog.status === 'PARTIAL' ? '#d97706' : '#dc2626', fontWeight: 600 }}>
                            <Clock size={12} />
                            <span>{prog.collected} of {prog.total} items claimed</span>
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className="btn-primary"
                            style={{ padding: '5px 12px', fontSize: '12px' }}
                            onClick={() => setActiveIssueStudent(student)}
                          >
                            <span>Dispense Items</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 3: CENTRAL INVENTORY */}
        {activeNav === 'inventory' && (
          <div className="dashboard-panel">
            <div className="panel-header">
              <h2 className="panel-title">
                <Boxes size={18} />
                <span>Central Warehouse Buffer Inventory</span>
              </h2>
              <button className="btn-primary" onClick={() => setIsInventoryOpen(true)}>
                <span>Adjust Stock Levels</span>
              </button>
            </div>

            <div className="directory-table-wrapper">
              <table className="directory-table">
                <thead>
                  <tr>
                    <th>Division</th>
                    <th>Material Item</th>
                    <th>Category</th>
                    <th>Units Issued</th>
                    <th>Available Stock</th>
                    <th>Reserved Buffer</th>
                  </tr>
                </thead>
                <tbody>
                  {['school', 'college', 'degree'].map(div => {
                    const items = KIT_ITEMS_CATALOG[div] || [];
                    return items.map(item => {
                      const stockData = inventory?.[div]?.[item.id] || { totalStock: 0, issued: 0, reserved: 0 };
                      const isLow = stockData.totalStock < 50;
                      return (
                        <tr key={`${div}-${item.id}`}>
                          <td>
                            <span className={`division-table-badge badge-div-${div}`}>
                              {DIVISION_META[div]?.shortCode}
                            </span>
                          </td>
                          <td>
                            <strong>{item.name}</strong>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.description}</div>
                          </td>
                          <td>
                            <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase' }}>
                              {item.category}
                            </span>
                          </td>
                          <td>
                            <span style={{ fontWeight: 700, color: '#2563eb' }}>{stockData.issued || 0}</span>
                          </td>
                          <td>
                            <span style={{ fontWeight: 700, color: isLow ? '#dc2626' : '#16a34a' }}>
                              {stockData.totalStock || 0} units
                            </span>
                            {isLow && (
                              <span style={{ marginLeft: '6px', fontSize: '10px', background: '#fef2f2', color: '#dc2626', padding: '1px 5px', borderRadius: '3px', fontWeight: 700 }}>
                                Low Stock
                              </span>
                            )}
                          </td>
                          <td>
                            <span style={{ color: 'var(--text-muted)' }}>{stockData.reserved || 0}</span>
                          </td>
                        </tr>
                      );
                    });
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 4: DIGITAL PASS (STUDENT VIEW) */}
        {activeNav === 'pass' && (
          <div className="dashboard-panel" style={{ maxWidth: '640px', margin: '0 auto' }}>
            <div className="panel-header" style={{ marginBottom: '14px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.04em' }}>
                  {DIVISION_META[currentStudentProfile.division]?.institution}
                </span>
                <h2 className="panel-title" style={{ marginTop: '2px' }}>Student Material Distribution Pass</h2>
              </div>
              <button className="btn-secondary" onClick={() => window.print()}>
                <Printer size={13} />
                <span>Print</span>
              </button>
            </div>

            {/* Flat Grouped Profile & QR Voucher (Flattened nested cards) */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              gap: '14px', 
              background: 'var(--bg-input)', 
              padding: '14px', 
              borderRadius: '8px', 
              marginBottom: '12px', 
              border: '1px solid var(--border-color)' 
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
                  {currentStudentProfile.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <strong style={{ fontSize: '15px' }}>{currentStudentProfile.name}</strong>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{currentStudentProfile.studentId}</span> • {currentStudentProfile.grade} (Sec {currentStudentProfile.section}) • Roll #{currentStudentProfile.rollNumber}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--primary)', fontWeight: 600, marginTop: '2px' }}>
                    Pickup: {DIVISION_META[currentStudentProfile.division]?.counter}
                  </div>
                </div>
              </div>

              {/* Compact QR + Code */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                <QrCode size={40} className="text-slate-800" />
                <div style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--primary)', marginTop: '4px' }}>
                  {currentStudentProfile.voucherCode}
                </div>
              </div>
            </div>

            {/* Counter Pickup Info Bar */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              padding: '8px 12px', 
              borderRadius: '6px', 
              background: '#ffffff', 
              border: '1px solid var(--border-color)', 
              marginBottom: '14px',
              fontSize: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)', fontWeight: 600 }}>
                <MapPin size={13} style={{ color: 'var(--primary)' }} />
                <span>{DIVISION_META[currentStudentProfile.division]?.counter}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)' }}>
                <Calendar size={13} />
                <span>Mon - Sat: 08:30 AM – 04:30 PM</span>
              </div>
            </div>

            {/* Unified Flat Items Checklist */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.04em', marginBottom: '8px' }}>
                Assigned Items ({getKitItemsForDivision(currentStudentProfile.division).length} Items):
              </div>
              <div style={{ 
                border: '1px solid var(--border-color)', 
                borderRadius: '8px', 
                overflow: 'hidden', 
                background: '#ffffff' 
              }}>
                {getKitItemsForDivision(currentStudentProfile.division).map((item, idx, arr) => {
                  const collected = currentStudentProfile.collectedItems?.[item.id];
                  const isCollected = collected?.isCollected;
                  const sizeRecorded = collected?.size || currentStudentProfile.preferredSizes?.[item.id];

                  return (
                    <div 
                      key={item.id} 
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderBottom: idx < arr.length - 1 ? '1px solid var(--border-color)' : 'none',
                        background: isCollected ? '#ecfdf5' : '#ffffff'
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item.name}</strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {item.hasSize && sizeRecorded ? `Size: ${sizeRecorded}` : item.unit}
                        </div>
                      </div>
                      <div>
                        {isCollected ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', fontWeight: 700, color: '#16a34a' }}>
                            <CheckCircle2 size={13} />
                            <span>COLLECTED</span>
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', fontWeight: 700, color: '#2563eb' }}>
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
        )}

        {/* VIEW 5: AUDIT LOGS */}
        {activeNav === 'audit' && (
          <div className="dashboard-panel">
            <div className="panel-header">
              <h2 className="panel-title">
                <History size={18} />
                <span>Transaction &amp; Issuance History</span>
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{auditLogs.length} Records</span>
            </div>

            <div className="directory-table-wrapper">
              <table className="directory-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Student / Division</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => (
                    <tr key={log.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
                        {new Date(log.timestamp).toLocaleString('en-GB')}
                      </td>
                      <td>
                        <span style={{ fontSize: '11px', fontWeight: 700, background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                          {log.action}
                        </span>
                      </td>
                      <td>
                        <strong>{log.studentName || 'System'}</strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log.division?.toUpperCase()}</div>
                      </td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* =========================================================================
         MODALS
         ========================================================================= */}
      <IssueKitModal
        isOpen={Boolean(activeIssueStudent)}
        student={activeIssueStudent}
        currentUser={currentUser}
        onClose={() => setActiveIssueStudent(null)}
        onConfirmIssue={handleIssueKit}
        onResetKit={handleResetKit}
      />

      <StudentDetailModal
        isOpen={Boolean(activeDetailStudent)}
        student={activeDetailStudent}
        onClose={() => setActiveDetailStudent(null)}
        onOpenIssue={(s) => setActiveIssueStudent(s)}
      />

      <DigitalPassModal
        isOpen={Boolean(activePassStudent)}
        student={activePassStudent}
        onClose={() => setActivePassStudent(null)}
      />

      <AddEditStudentModal
        isOpen={isAddEditOpen}
        studentToEdit={studentToEdit}
        onClose={() => setIsAddEditOpen(false)}
        onSave={handleSaveStudent}
      />

      <InventoryModal
        isOpen={isInventoryOpen}
        inventory={inventory}
        onClose={() => setIsInventoryOpen(false)}
        onUpdateStock={handleUpdateStock}
      />
    </div>
  );
}
