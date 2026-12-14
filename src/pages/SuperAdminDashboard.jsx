import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Boxes, 
  UserPlus, 
  Download, 
  RotateCcw, 
  History, 
  Package, 
  CheckCircle2, 
  Clock, 
  Layers,
  ChevronRight
} from 'lucide-react';
import StatsOverview from '../components/StatsOverview';
import StudentTable from '../components/StudentTable';
import IssueKitModal from '../components/IssueKitModal';
import StudentDetailModal from '../components/StudentDetailModal';
import DigitalPassModal from '../components/DigitalPassModal';
import AddEditStudentModal from '../components/AddEditStudentModal';
import InventoryModal from '../components/InventoryModal';
import { calculateStudentKitProgress } from '../data/kitConfig';

export default function SuperAdminDashboard({
  currentUser,
  students,
  inventory,
  auditLogs,
  onIssueKit,
  onResetKit,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onUpdateStock,
  onResetData
}) {
  // Modal states
  const [activeIssueStudent, setActiveIssueStudent] = useState(null);
  const [activeDetailStudent, setActiveDetailStudent] = useState(null);
  const [activePassStudent, setActivePassStudent] = useState(null);
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [showAuditLogs, setShowAuditLogs] = useState(false);

  // Export CSV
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
      'Fulfillment Status',
      'Items Claimed',
      'Total Required Items',
      'Uniform/Shirt Size',
      'Shoe Size'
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
        prog.total,
        `"${s.collectedItems?.uniform?.size || s.collectedItems?.shirt?.size || s.preferredSizes?.uniform || s.preferredSizes?.shirt || 'N/A'}"`,
        `"${s.collectedItems?.shoes?.size || s.preferredSizes?.shoes || 'N/A'}"`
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

  const handleOpenAdd = () => {
    setStudentToEdit(null);
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (student) => {
    setStudentToEdit(student);
    setIsAddEditOpen(true);
  };

  const handleSaveStudent = (data, studentId) => {
    if (studentId) {
      onEditStudent(studentId, data);
    } else {
      onAddStudent(data);
    }
  };

  return (
    <div className="dashboard-content-container">
      {/* Superadmin Hero Banner */}
      <div className="dashboard-hero-banner">
        <div className="hero-left">
          <div className="hero-shield-pill">
            <ShieldCheck size={16} />
            <span>SUPERADMINISTRATOR CONSOLE</span>
          </div>
          <h1 className="hero-main-title">
            Materials & Kit Distribution Command Center
          </h1>
          <p className="hero-description">
            Complete institutional overview across School (TGIS), PU College (TPU), and Degree College (TDC). 
            Track inventory stocks, verify student voucher claims, dispense kits, and audit transactions.
          </p>

          <div className="hero-action-buttons">
            <button className="btn btn-white-hero" onClick={handleOpenAdd}>
              <UserPlus size={16} />
              <span>Enroll Student</span>
            </button>
            <button className="btn btn-white-hero" onClick={() => setIsInventoryOpen(true)}>
              <Boxes size={16} />
              <span>Central Inventory ({inventory ? Object.values(inventory).flatMap(o => Object.values(o)).reduce((acc, c) => acc + (c.totalStock || 0), 0) : 0} in stock)</span>
            </button>
            <button className="btn btn-hero-secondary" onClick={handleExportCSV}>
              <Download size={16} />
              <span>Export CSV</span>
            </button>
            <button 
              className={`btn btn-hero-secondary ${showAuditLogs ? 'active' : ''}`}
              onClick={() => setShowAuditLogs(!showAuditLogs)}
            >
              <History size={16} />
              <span>{showAuditLogs ? 'Hide Audit Log' : 'View Audit Log'}</span>
            </button>
          </div>
        </div>

        <div className="hero-right hidden-mobile">
          <div className="division-matrix-card">
            <div className="matrix-card-title">Kit Rules Matrix:</div>
            <div className="matrix-row">
              <span className="matrix-pill school">TGIS (School)</span>
              <span className="matrix-items-text">Bag, Books, Uniform, Shoes, Socks (5 items)</span>
            </div>
            <div className="matrix-row">
              <span className="matrix-pill college">TPU (PU College)</span>
              <span className="matrix-items-text">Shirt, Bag, Books (3 items)</span>
            </div>
            <div className="matrix-row">
              <span className="matrix-pill degree">TDC (Degree)</span>
              <span className="matrix-items-text">Bag, Calculator (2 items)</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Overview */}
      <StatsOverview students={students} inventory={inventory} activeDivision="all" />

      {/* Audit Log Drawer if toggled */}
      {showAuditLogs && (
        <div className="audit-log-panel">
          <div className="audit-panel-header">
            <div className="audit-header-title">
              <History size={18} className="text-indigo-600 mr-2" />
              <span>Recent Kit Transactions & Audit Logs</span>
            </div>
            <button className="btn-tiny" onClick={() => setShowAuditLogs(false)}>
              Close
            </button>
          </div>
          <div className="audit-logs-table-wrap">
            <table className="custom-data-table audit-table">
              <thead>
                <tr>
                  <th style={{ width: '20%' }}>Timestamp</th>
                  <th style={{ width: '20%' }}>Action Type</th>
                  <th style={{ width: '20%' }}>Student / Division</th>
                  <th style={{ width: '40%' }}>Event Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.slice(0, 15).map(log => (
                  <tr key={log.id}>
                    <td className="text-xs text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleString('en-GB')}
                    </td>
                    <td>
                      <span className="badge-audit-action">{log.action}</span>
                    </td>
                    <td>
                      <div className="text-xs font-semibold text-slate-800">{log.studentName || 'System'}</div>
                      <span className="text-xs text-slate-500">{log.division?.toUpperCase()}</span>
                    </td>
                    <td className="text-xs text-slate-600">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Student Records Table */}
      <StudentTable
        students={students}
        currentUser={currentUser}
        onIssueKit={(student) => setActiveIssueStudent(student)}
        onViewStudent={(student) => setActiveDetailStudent(student)}
        onViewPass={(student) => setActivePassStudent(student)}
        onAddStudent={handleOpenAdd}
        onEditStudent={handleOpenEdit}
        onDeleteStudent={onDeleteStudent}
        onExportCSV={handleExportCSV}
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
        onUpdateStock={onUpdateStock}
      />
    </div>
  );
}

