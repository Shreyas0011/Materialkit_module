// =========================================================================
// Security & Privacy Utility Service
// Provides CSPRNG generation, PBKDF2-SHA256 password hashing, CSV injection
// neutralization, input sanitization, session validation, and PII masking.
// =========================================================================

const ALLOWED_ROLES = new Set(['superadmin', 'admin', 'student']);
const PBKDF2_ITERATIONS = 100000;

/**
 * Unbiased cryptographically secure random integer in [min, max] (inclusive).
 */
export function secureRandomInt(min, max) {
  const range = max - min + 1;
  if (range <= 0) return min;

  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const maxUint32 = 0xffffffff;
    const limit = maxUint32 - ((maxUint32 + 1) % range);
    const buf = new Uint32Array(1);
    let value;
    do {
      window.crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return min + (value % range);
  }

  throw new Error('Cryptographically secure random generator is unavailable in this browser.');
}

/**
 * Generates a cryptographically secure 6-digit OTP distinct from previousOtp.
 */
export function generateSecureOtp(previousOtp = '') {
  let next = '';
  do {
    next = String(secureRandomInt(100000, 999999));
  } while (next === previousOtp);
  return next;
}

/**
 * Generates a random hex salt using Web Crypto CSPRNG.
 */
export function generateSaltHex(byteLength = 16) {
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const clean = String(hex || '').trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/**
 * Constant-time string comparison to reduce timing side-channels.
 */
export function timingSafeEqualHex(a = '', b = '') {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Derives a PBKDF2-SHA256 hash for a password + salt using Web Crypto API.
 */
export async function hashPassword(password, saltHex = generateSaltHex()) {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(String(password)),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );

  return {
    passwordSalt: saltHex,
    passwordHash: bytesToHex(derivedBits)
  };
}

/**
 * Verifies a plaintext candidate password against stored salt + PBKDF2-SHA256 hash.
 */
export async function verifyPassword(candidate, saltHex, expectedHashHex) {
  if (!candidate || !saltHex || !expectedHashHex) return false;
  const { passwordHash } = await hashPassword(candidate, saltHex);
  return timingSafeEqualHex(passwordHash, expectedHashHex);
}

/**
 * Password complexity check (OWASP ASVS / DPDP reasonable safeguards).
 */
export function validatePasswordStrength(password) {
  if (!password || password.length < 8) {
    return 'New password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return 'New password must include uppercase, lowercase, and at least one number.';
  }
  return null;
}

/**
 * Neutralizes spreadsheet formula injection (CSV/DDE injection: OWASP A03).
 */
export function sanitizeCsvCell(value) {
  const raw = String(value ?? '');
  const needsPrefix = /^[\t\r=+\-@]/.test(raw);
  const safe = needsPrefix ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Sanitizes text fields: strips control characters and bounds maximum length.
 */
export function sanitizeText(value, maxLength = 160) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Masks email addresses for DPDP Act data minimization in logs/displays.
 */
export function maskEmail(email) {
  const str = String(email || '').trim();
  const atIdx = str.indexOf('@');
  if (atIdx <= 1) return '***';
  const local = str.slice(0, atIdx);
  const domain = str.slice(atIdx + 1);
  return `${local[0]}***${local.length > 2 ? local[local.length - 1] : ''}@${domain}`;
}

/**
 * Validates parsed auth session objects read from browser storage.
 */
export function validateStoredSession(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;
  if (!ALLOWED_ROLES.has(parsed.role)) return null;
  if (typeof parsed.id !== 'string' || typeof parsed.name !== 'string') return null;
  return {
    id: sanitizeText(parsed.id, 64),
    name: sanitizeText(parsed.name, 100),
    email: sanitizeText(parsed.email || '', 120),
    role: parsed.role,
    roleLabel: sanitizeText(parsed.roleLabel || parsed.role.toUpperCase(), 60),
    avatar: parsed.avatar ? sanitizeText(parsed.avatar, 4) : undefined,
    studentId: parsed.studentId ? sanitizeText(parsed.studentId, 40) : undefined,
    division: parsed.division ? sanitizeText(parsed.division, 20) : undefined,
    defaultName: parsed.defaultName ? sanitizeText(parsed.defaultName, 100) : undefined,
    defaultEmail: parsed.defaultEmail ? sanitizeText(parsed.defaultEmail, 120) : undefined
  };
}
