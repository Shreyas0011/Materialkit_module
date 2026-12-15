import React, { useEffect } from 'react';
import { Package, ShieldCheck, UserCheck, GraduationCap } from 'lucide-react';
import { getStaffCredentialForUser } from '../services/storageService';

const LOCAL_ROLES = [
  {
    id: 'local-superadmin',
    name: 'Super Admin',
    email: 'superadmin@local.dev',
    role: 'superadmin',
    roleLabel: 'Super Administrator',
    desc: 'View student items, manage inventory details, audit logs & student enrollment',
    icon: ShieldCheck,
  },
  {
    id: 'local-admin',
    name: 'Kit Desk Officer',
    email: 'desk.admin@local.dev',
    role: 'admin',
    roleLabel: 'Distribution Admin',
    desc: 'Issue material kits, look up vouchers, view inventory & audit logs',
    icon: UserCheck,
  },
  {
    id: 'local-student',
    name: 'Student Preview',
    email: 'student@local.dev',
    role: 'student',
    roleLabel: 'Student',
    desc: 'View digital kit pass with OTP authentication & issued material checklist',
    icon: GraduationCap,
  },
];

// Centralized campus authentication in production; clean local role selector when run standalone on localhost.
export default function LoginPage({ onLoginSuccess }) {
  const isLocalStandalone =
    typeof window !== 'undefined' &&
    window.self === window.top &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  useEffect(() => {
    if (typeof window === 'undefined' || isLocalStandalone) return;
    if (window.top && window.top !== window) {
      window.top.location.href = '/';
    } else {
      window.location.href = '/';
    }
  }, [isLocalStandalone]);

  if (!isLocalStandalone) {
    return (
      <div style={{
        display: 'grid',
        placeItems: 'center',
        minHeight: '100vh',
        background: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Outfit", "Plus Jakarta Sans", sans-serif',
        padding: '24px'
      }}>
        <div style={{
          background: '#ffffff',
          border: '1px solid rgba(37, 99, 235, 0.15)',
          borderRadius: '20px',
          padding: '36px 40px',
          boxShadow: '0 12px 32px rgba(37, 99, 235, 0.08)',
          textAlign: 'center',
          maxWidth: '440px'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            border: '3px solid rgba(37, 99, 235, 0.18)',
            borderTopColor: '#2563eb',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 16px'
          }} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }}>
            Redirecting to Overall360 Gateway
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
            Individual login pages have been retired. Authenticate via the main Overall360 Campus Gateway.
          </p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      placeItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Plus Jakarta Sans", sans-serif',
      padding: '24px',
    }}>
      <div style={{
        background: '#ffffff',
        border: '1px solid rgba(37, 99, 235, 0.14)',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 16px 40px rgba(15, 23, 42, 0.08)',
        width: '100%',
        maxWidth: '460px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: '#2563eb',
            color: '#ffffff',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}>
            <Package size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Material Kit Distribution
            </h1>
            <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '2px 0 0' }}>
              Local standalone access — select a role to continue
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {LOCAL_ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  const { icon, ...userPayload } = item;
                  if (item.role !== 'student') {
                    const savedCreds = getStaffCredentialForUser(item);
                    onLoginSuccess?.({
                      ...userPayload,
                      name: savedCreds?.name || item.name,
                      email: savedCreds?.email || item.email,
                      defaultName: item.name,
                      defaultEmail: item.email,
                    });
                  } else {
                    onLoginSuccess?.(userPayload);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  width: '100%',
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#2563eb';
                  e.currentTarget.style.background = '#eff6ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.background = '#f8fafc';
                }}
              >
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: '#dbeafe',
                  color: '#1d4ed8',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}>
                  <Icon size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
                    {item.roleLabel}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px', lineHeight: 1.4 }}>
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
