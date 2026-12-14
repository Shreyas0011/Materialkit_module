import React from 'react';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  PackageCheck, 
  Boxes 
} from 'lucide-react';
import { calculateStudentKitProgress } from '../data/kitConfig';

export default function StatsOverview({ students, inventory, activeDivision = 'all' }) {
  // Filter students based on active division if selected
  const filteredStudents = activeDivision === 'all' 
    ? students 
    : students.filter(s => s.division === activeDivision);

  const totalStudents = filteredStudents.length;

  let collectedCount = 0;
  let partialCount = 0;
  let pendingCount = 0;
  let totalItemsIssued = 0;
  let totalItemsRequired = 0;

  filteredStudents.forEach(student => {
    const progress = calculateStudentKitProgress(student);
    totalItemsRequired += progress.total;
    totalItemsIssued += progress.collected;

    if (progress.status === 'COLLECTED') {
      collectedCount += 1;
    } else if (progress.status === 'PARTIAL') {
      partialCount += 1;
    } else {
      pendingCount += 1;
    }
  });

  const completionRate = totalStudents > 0 
    ? Math.round((collectedCount / totalStudents) * 100) 
    : 0;

  const itemIssueRate = totalItemsRequired > 0 
    ? Math.round((totalItemsIssued / totalItemsRequired) * 100) 
    : 0;

  // Calculate total stock remaining across inventory
  let totalStockRemaining = 0;
  if (inventory) {
    const divisionsToCount = activeDivision === 'all' 
      ? ['school', 'college', 'degree'] 
      : [activeDivision];

    divisionsToCount.forEach(div => {
      const items = inventory[div] || {};
      Object.values(items).forEach(itm => {
        totalStockRemaining += Number(itm.totalStock || 0);
      });
    });
  }

  return (
    <div className="stats-overview-grid">
      {/* Total Students Card */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Enrolled Students</span>
          <div className="stat-icon-badge bg-indigo-50 text-indigo-600">
            <Users size={20} />
          </div>
        </div>
        <div className="stat-card-value">{totalStudents}</div>
        <div className="stat-card-footer">
          <span className="stat-badge badge-neutral">
            {activeDivision === 'all' ? 'All 3 Divisions' : `${activeDivision.toUpperCase()} Division`}
          </span>
          <span className="stat-subtext">Eligibility Verified</span>
        </div>
      </div>

      {/* Fully Collected Card */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Fully Collected Kits</span>
          <div className="stat-icon-badge bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={20} />
          </div>
        </div>
        <div className="stat-card-value text-emerald-600">{collectedCount}</div>
        <div className="stat-card-footer">
          <span className="stat-badge badge-success">
            {completionRate}% of cohort
          </span>
          <span className="stat-subtext">All items claimed</span>
        </div>
      </div>

      {/* Partial Collection Card */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Partial / In-Progress</span>
          <div className="stat-icon-badge bg-amber-50 text-amber-600">
            <Clock size={20} />
          </div>
        </div>
        <div className="stat-card-value text-amber-600">{partialCount}</div>
        <div className="stat-card-footer">
          <span className="stat-badge badge-warning">
            Awaiting remaining items
          </span>
          <span className="stat-subtext">Size / backorder hold</span>
        </div>
      </div>

      {/* Pending Collection Card */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Pending Distribution</span>
          <div className="stat-icon-badge bg-rose-50 text-rose-600">
            <AlertCircle size={20} />
          </div>
        </div>
        <div className="stat-card-value text-rose-600">{pendingCount}</div>
        <div className="stat-card-footer">
          <span className="stat-badge badge-danger">
            Not yet reported
          </span>
          <span className="stat-subtext">Voucher pass active</span>
        </div>
      </div>

      {/* Total Items Issued Card */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Total Units Issued</span>
          <div className="stat-icon-badge bg-blue-50 text-blue-600">
            <PackageCheck size={20} />
          </div>
        </div>
        <div className="stat-card-value text-blue-600">{totalItemsIssued}</div>
        <div className="stat-card-footer">
          <span className="stat-badge badge-info">
            {itemIssueRate}% Fulfilled
          </span>
          <span className="stat-subtext">of {totalItemsRequired} total</span>
        </div>
      </div>

      {/* Stock Health */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-title">Inventory in Stores</span>
          <div className="stat-icon-badge bg-purple-50 text-purple-600">
            <Boxes size={20} />
          </div>
        </div>
        <div className="stat-card-value text-purple-600">{totalStockRemaining}</div>
        <div className="stat-card-footer">
          <span className="stat-badge badge-purple">
            In-Stock Buffer
          </span>
          <span className="stat-subtext">Across warehouse racks</span>
        </div>
      </div>
    </div>
  );
}

