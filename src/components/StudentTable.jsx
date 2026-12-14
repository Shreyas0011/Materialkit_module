import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  CheckCircle, 
  Clock, 
  QrCode, 
  Eye, 
  Edit3, 
  Trash2, 
  Plus, 
  Package, 
  ChevronRight,
  Sparkles,
  Download
} from 'lucide-react';
import { 
  DIVISION_META, 
  getKitItemsForDivision, 
  calculateStudentKitProgress 
} from '../data/kitConfig';

export default function StudentTable({ 
  students, 
  currentUser, 
  onIssueKit, 
  onViewStudent, 
  onViewPass, 
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onExportCSV
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [divisionFilter, setDivisionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Filter students based on search, division, and status
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Division filter
      if (divisionFilter !== 'all' && student.division !== divisionFilter) {
        return false;
      }

      const progress = calculateStudentKitProgress(student);

      // Status filter
      if (statusFilter !== 'all' && progress.status !== statusFilter) {
        return false;
      }

      // Search term
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        const matchesName = student.name?.toLowerCase().includes(query);
        const matchesId = student.studentId?.toLowerCase().includes(query);
        const matchesSats = student.satsNumber?.toLowerCase().includes(query);
        const matchesVoucher = student.voucherCode?.toLowerCase().includes(query);
        const matchesGrade = student.grade?.toLowerCase().includes(query);
        const matchesRoll = student.rollNumber?.toLowerCase().includes(query);

        return matchesName || matchesId || matchesSats || matchesVoucher || matchesGrade || matchesRoll;
      }

      return true;
    });
  }, [students, divisionFilter, statusFilter, searchTerm]);

  const getStatusBadge = (progress) => {
    switch (progress.status) {
      case 'COLLECTED':
        return (
          <span className="status-pill status-pill-success">
            <CheckCircle size={13} className="mr-1" /> Fully Collected
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="status-pill status-pill-warning">
            <Clock size={13} className="mr-1" /> Partial ({progress.collected}/{progress.total})
          </span>
        );
      default:
        return (
          <span className="status-pill status-pill-pending">
            <Clock size={13} className="mr-1" /> Pending Issue
          </span>
        );
    }
  };

  const getDivisionBadge = (division) => {
    const meta = DIVISION_META[division] || DIVISION_META.college;
    return (
      <span className={`division-tag tag-${division}`}>
        <span className="tag-dot"></span>
        {meta.shortCode} - {meta.name}
      </span>
    );
  };

  return (
    <div className="table-card-container">
      {/* Top Filter and Search Bar */}
      <div className="table-toolbar">
        <div className="toolbar-left">
          {/* Division Tabs */}
          <div className="division-segmented-control">
            <button
              className={`segmented-btn ${divisionFilter === 'all' ? 'active' : ''}`}
              onClick={() => setDivisionFilter('all')}
            >
              All Divisions
              <span className="count-bubble">{students.length}</span>
            </button>
            <button
              className={`segmented-btn ${divisionFilter === 'school' ? 'active' : ''}`}
              onClick={() => setDivisionFilter('school')}
            >
              School (TGIS)
              <span className="count-bubble">
                {students.filter(s => s.division === 'school').length}
              </span>
            </button>
            <button
              className={`segmented-btn ${divisionFilter === 'college' ? 'active' : ''}`}
              onClick={() => setDivisionFilter('college')}
            >
              PU College (TPU)
              <span className="count-bubble">
                {students.filter(s => s.division === 'college').length}
              </span>
            </button>
            <button
              className={`segmented-btn ${divisionFilter === 'degree' ? 'active' : ''}`}
              onClick={() => setDivisionFilter('degree')}
            >
              Degree (TDC)
              <span className="count-bubble">
                {students.filter(s => s.division === 'degree').length}
              </span>
            </button>
          </div>
        </div>

        <div className="toolbar-right">
          {/* Status Dropdown */}
          <div className="filter-select-wrapper">
            <Filter size={15} className="select-icon" />
            <select
              className="table-select-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="COLLECTED">Fully Collected</option>
              <option value="PARTIAL">Partially Collected</option>
              <option value="PENDING">Pending Issue</option>
            </select>
          </div>

          {/* Export CSV Button */}
          {onExportCSV && (
            <button 
              className="btn btn-secondary btn-sm" 
              onClick={onExportCSV}
              title="Export Current Student Kit Records to CSV"
            >
              <Download size={15} />
              <span className="hidden-mobile">Export CSV</span>
            </button>
          )}

          {/* Add Student Button (Superadmin / Admin) */}
          {currentUser?.role === 'superadmin' && onAddStudent && (
            <button 
              className="btn btn-primary btn-sm"
              onClick={onAddStudent}
            >
              <Plus size={16} />
              <span>Enroll Student</span>
            </button>
          )}
        </div>
      </div>

      {/* Search Input Field */}
      <div className="search-bar-row">
        <div className="search-input-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by student name, ID (e.g. TPU-2026-104), SATS number, voucher code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-text-input"
          />
          {searchTerm && (
            <button 
              className="clear-search-btn" 
              onClick={() => setSearchTerm('')}
            >
              &times;
            </button>
          )}
        </div>
        <div className="results-count-text">
          Showing <strong>{filteredStudents.length}</strong> of {students.length} students
        </div>
      </div>

      {/* Main Data Table */}
      <div className="table-responsive-wrapper">
        <table className="custom-data-table">
          <thead>
            <tr>
              <th style={{ width: '28%' }}>Student Profile</th>
              <th style={{ width: '18%' }}>Division & Class</th>
              <th style={{ width: '28%' }}>Required Kit Items</th>
              <th style={{ width: '14%' }}>Kit Status</th>
              <th style={{ width: '12%', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="5" className="table-empty-cell">
                  <div className="empty-state-content">
                    <Package size={36} className="text-slate-400 mb-2" />
                    <div className="empty-title">No students found</div>
                    <div className="empty-subtitle">
                      {searchTerm 
                        ? `No matching records for "${searchTerm}". Try adjusting your search term or filters.` 
                        : 'No student records in this division or status category.'}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              filteredStudents.map(student => {
                const progress = calculateStudentKitProgress(student);
                const kitItems = getKitItemsForDivision(student.division);

                return (
                  <tr key={student.id} className="table-row-hover">
                    {/* Student Profile */}
                    <td>
                      <div className="student-cell-box">
                        <div className="student-avatar-badge">
                          {student.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="student-info-col">
                          <div className="student-name-text">
                            {student.name}
                            <span className="student-roll-pill">Roll #{student.rollNumber || '01'}</span>
                          </div>
                          <div className="student-sub-ids">
                            <span className="code-badge">{student.studentId}</span>
                            {student.satsNumber && (
                              <span className="sats-text">{student.satsNumber}</span>
                            )}
                          </div>
                          <div className="student-voucher-hint">
                            Pass: <code>{student.voucherCode}</code>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Division & Class */}
                    <td>
                      <div className="division-cell-col">
                        {getDivisionBadge(student.division)}
                        <div className="class-section-text">
                          {student.grade} - Sec {student.section}
                        </div>
                        <div className="pickup-counter-text">
                          {DIVISION_META[student.division]?.counter}
                        </div>
                      </div>
                    </td>

                    {/* Required Kit Items & Progress Chips */}
                    <td>
                      <div className="kit-progress-col">
                        <div className="progress-bar-row">
                          <div className="mini-progress-track">
                            <div 
                              className={`mini-progress-fill ${progress.status === 'COLLECTED' ? 'fill-success' : 'fill-primary'}`}
                              style={{ width: `${progress.percentage}%` }}
                            ></div>
                          </div>
                          <span className="progress-percentage-label">{progress.percentage}%</span>
                        </div>

                        {/* Individual Item Status Chips for This Division */}
                        <div className="kit-chips-container">
                          {kitItems.map(item => {
                            const isCollected = student.collectedItems?.[item.id]?.isCollected;
                            const sizeInfo = student.collectedItems?.[item.id]?.size;
                            return (
                              <div
                                key={item.id}
                                className={`item-mini-chip ${isCollected ? 'chip-collected' : 'chip-pending'}`}
                                title={`${item.name} (${item.category}): ${isCollected ? 'Collected' : 'Pending'}${sizeInfo ? ` - Size: ${sizeInfo}` : ''}`}
                              >
                                {isCollected ? (
                                  <CheckCircle size={11} className="chip-icon check" />
                                ) : (
                                  <Clock size={11} className="chip-icon clock" />
                                )}
                                <span className="chip-text">{item.shortName}</span>
                                {item.hasSize && sizeInfo && (
                                  <span className="chip-size-tag">{sizeInfo}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </td>

                    {/* Kit Status */}
                    <td>
                      <div className="status-cell-col">
                        {getStatusBadge(progress)}
                        <span className="items-fraction-label">
                          {progress.collected} of {progress.total} items received
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: 'right' }}>
                      <div className="table-actions-group">
                        {/* Issue Kit Button */}
                        <button
                          className={`btn-action btn-issue ${progress.status === 'COLLECTED' ? 'btn-issue-done' : ''}`}
                          onClick={() => onIssueKit(student)}
                          title={progress.status === 'COLLECTED' ? 'Kit Already Complete (Click to Review)' : 'Issue Remaining Kit Items'}
                        >
                          <Package size={14} />
                          <span>{progress.status === 'COLLECTED' ? 'Fulfilled' : 'Issue Kit'}</span>
                        </button>

                        {/* Digital Pass Button */}
                        <button
                          className="btn-action-icon"
                          onClick={() => onViewPass(student)}
                          title="View Student Digital Collection Pass"
                        >
                          <QrCode size={15} />
                        </button>

                        {/* Student Details */}
                        <button
                          className="btn-action-icon"
                          onClick={() => onViewStudent(student)}
                          title="View Student File & Audit Logs"
                        >
                          <Eye size={15} />
                        </button>

                        {/* Edit Student (Superadmin) */}
                        {currentUser?.role === 'superadmin' && onEditStudent && (
                          <button
                            className="btn-action-icon"
                            onClick={() => onEditStudent(student)}
                            title="Edit Student Information"
                          >
                            <Edit3 size={15} />
                          </button>
                        )}

                        {/* Delete Student (Superadmin) */}
                        {currentUser?.role === 'superadmin' && onDeleteStudent && (
                          <button
                            className="btn-action-icon btn-action-delete"
                            onClick={() => onDeleteStudent(student)}
                            title="Delete Student Record"
                          >
                            <Trash2 size={15} />
                          </button>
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
  );
}

