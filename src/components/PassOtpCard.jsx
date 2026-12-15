import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ShieldCheck, Clock } from 'lucide-react';
import { generateSecureOtp } from '../services/securityService';

const OTP_REFRESH_SECONDS = 30;

export default function PassOtpCard({ studentId, voucherCode, onManualReset }) {
  const [otp, setOtp] = useState(() => generateSecureOtp());
  const [secondsLeft, setSecondsLeft] = useState(OTP_REFRESH_SECONDS);
  const [timerCycle, setTimerCycle] = useState(0);

  useEffect(() => {
    setOtp(prev => generateSecureOtp(prev));
    setSecondsLeft(OTP_REFRESH_SECONDS);
    setTimerCycle(c => c + 1);
  }, [studentId]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setOtp(current => generateSecureOtp(current));
          return OTP_REFRESH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerCycle]);

  const handleManualReset = useCallback(() => {
    setOtp(current => generateSecureOtp(current));
    setSecondsLeft(OTP_REFRESH_SECONDS);
    setTimerCycle(c => c + 1);
    if (onManualReset) {
      onManualReset();
    }
  }, [onManualReset]);

  const formattedOtp = `${otp.slice(0, 3)} ${otp.slice(3)}`;
  const progressPercent = Math.round((secondsLeft / OTP_REFRESH_SECONDS) * 100);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: '8px',
        background: '#ffffff',
        border: '1px solid var(--border-color)',
        borderRadius: '10px',
        padding: '12px 14px',
        minWidth: '210px',
        flexShrink: 0
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)' }}>
          <ShieldCheck size={12} style={{ color: 'var(--primary)' }} />
          <span>Pass Auth OTP</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: secondsLeft <= 5 ? '#dc2626' : 'var(--text-muted)', fontWeight: 600 }}>
          <Clock size={11} />
          <span>{secondsLeft}s</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
        <div
          style={{
            fontSize: '22px',
            fontWeight: 800,
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.1em',
            color: 'var(--primary)',
            lineHeight: 1.1
          }}
        >
          {formattedOtp}
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={handleManualReset}
          style={{ padding: '4px 9px', fontSize: '11px', gap: '4px', whiteSpace: 'nowrap' }}
          title="Manually generate a new OTP"
        >
          <RefreshCw size={11} />
          <span>Reset OTP</span>
        </button>
      </div>

      <div style={{ width: '100%', height: '4px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
        <div
          style={{
            width: `${progressPercent}%`,
            height: '100%',
            background: secondsLeft <= 5 ? '#dc2626' : 'var(--primary)',
            transition: 'width 0.3s linear'
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px', color: 'var(--text-muted)' }}>
        <span>Auto-refreshes every 30s</span>
        {voucherCode && (
          <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
            {voucherCode}
          </span>
        )}
      </div>
    </div>
  );
}
