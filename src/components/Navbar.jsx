import React from 'react';
import { 
  Package, 
  ShieldCheck, 
  UserCheck, 
  GraduationCap, 
  RotateCcw, 
  Home, 
  ChevronDown 
} from 'lucide-react';

export default function Navbar({ currentUser, onSwitchUser, allUsers, onResetData, onBackToHome }) {
  const [dropdownOpen, setDropdownOpen] = React.dropdownOpen ? React.useState(false) : React.useState(false);

  const getRoleIcon = (role) => {
    switch (role) {
      case 'superadmin':
        return <ShieldCheck size={16} className="text-purple-600" />;
      case 'admin':
        return <UserCheck size={16} className="text-blue-600" />;
      case 'student':
        return <GraduationCap size={16} className="text-emerald-600" />;
      default:
        return <Package size={16} />;
    }
  };

  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'superadmin':
        return { background: '#f3e8ff', color: '#7c3aed', border: '1px solid #d8b4fe' };
      case 'admin':
        return { background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe' };
      case 'student':
        return { background: '#d1fae5', color: '#047857', border: '1px solid #a7f3d0' };
      default:
        return { background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' };
    }
  };

  return (
    <header className="navbar-container">
      <div className="navbar-inner">
        {/* Left branding */}
        <div className="navbar-left">
          <div className="navbar-logo-badge" onClick={onBackToHome} style={{ cursor: 'pointer' }}>
            <div className="logo-icon-wrapper">
              <Package size={22} className="text-white" />
            </div>
            <div>
              <div className="navbar-brand-title">Overall360</div>
              <div className="navbar-module-sub">Material & Kit Distribution</div>
            </div>
          </div>

          <div className="navbar-divider"></div>

          {/* Quick Division Badges Indicator */}
          <div className="navbar-division-pills hidden-mobile">
            <span className="division-pill pill-school">School (5 items)</span>
            <span className="division-pill pill-college">PU College (3 items)</span>
            <span className="division-pill pill-degree">Degree (2 items)</span>
          </div>
        </div>

        {/* Right actions & role switcher */}
        <div className="navbar-right">
          {/* Quick Role Switcher Buttons */}
          <div className="role-switch-group">
            <span className="role-switch-label">Switch View:</span>
            {allUsers && allUsers.map(u => {
              const isActive = currentUser?.id === u.id;
              return (
                <button
                  key={u.id}
                  onClick={() => onSwitchUser(u)}
                  className={`role-tab-btn ${isActive ? 'active' : ''}`}
                  title={`Switch to ${u.roleLabel || u.name}`}
                >
                  {getRoleIcon(u.role)}
                  <span className="role-btn-text">
                    {u.role === 'superadmin' ? 'Superadmin' : u.role === 'admin' ? 'Issue Desk' : 'Student'}
                  </span>
                  {u.division && <span className="role-division-sub">({u.division})</span>}
                </button>
              );
            })}
          </div>

          {/* User Profile Pill */}
          <div className="navbar-user-chip">
            <div className="user-avatar-circle">
              {currentUser?.avatar || currentUser?.name?.substring(0, 2).toUpperCase() || 'US'}
            </div>
            <div className="user-details-box hidden-mobile">
              <div className="user-name">{currentUser?.name || 'Authorized User'}</div>
              <div className="user-role-badge" style={getRoleBadgeStyle(currentUser?.role)}>
                {getRoleIcon(currentUser?.role)}
                <span>{currentUser?.role?.toUpperCase()}</span>
              </div>
            </div>
          </div>

          {/* Reset Demo Data Button */}
          <button 
            className="navbar-icon-btn text-muted" 
            onClick={onResetData}
            title="Reset demo data to default test dataset"
          >
            <RotateCcw size={16} />
            <span className="hidden-mobile">Reset Data</span>
          </button>

          {/* Home / Exit */}
          {onBackToHome && (
            <button 
              className="navbar-icon-btn navbar-home-btn" 
              onClick={onBackToHome}
              title="Back to Overall360 Hub"
            >
              <Home size={16} />
              <span className="hidden-mobile">Overview</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

