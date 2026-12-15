// =========================================================================
// Storage Service for Material & Kit Distribution Portal
// Manages local state, student records, inventory deduction, and audit log
// =========================================================================

import { INITIAL_USERS, INITIAL_INVENTORY, INITIAL_STUDENTS } from '../data/initialData';
import { KIT_ITEMS_CATALOG, getKitItemsForDivision, calculateStudentKitProgress } from '../data/kitConfig';
import {
  secureRandomInt,
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  sanitizeText,
  maskEmail
} from './securityService';

const STORAGE_KEYS = {
  STUDENTS: 'overall360_kit_students_v1',
  INVENTORY: 'overall360_kit_inventory_v1',
  KIT_CATALOG: 'overall360_kit_catalog_v1',
  CURRENT_USER: 'overall360_kit_current_user_v1',
  AUDIT_LOGS: 'overall360_kit_audit_logs_v1',
  CUSTOM_USERS: 'overall360_kit_users_v1',
  STAFF_CREDENTIALS: 'overall360_kit_staff_credentials_v2'
};

// Pre-derived PBKDF2-SHA256 (100k iterations) local demo bootstrap digest (never stored in plaintext)
const DEMO_BOOTSTRAP_SALT = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';
const DEMO_BOOTSTRAP_HASH = 'f9afe371d9faabafc81ebf27026dbe1d3b7bfd793bed1ec340c02ba645b49c15';

// Safe storage wrapper
function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to read from localStorage [${key}]:`, err);
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to write to localStorage [${key}]:`, err);
  }
}

// ---------------------------------------------------------------------------
// Student Methods
// ---------------------------------------------------------------------------

function normalizeStudent(student) {
  if (!student || typeof student !== 'object') return student;

  const rawSizes = student.preferredSizes || {};
  const normalizedSizes = {
    ...rawSizes,
    ...(rawSizes.uniformSize && !rawSizes.uniform ? { uniform: rawSizes.uniformSize } : {}),
    ...(rawSizes.shoeSize && !rawSizes.shoes ? { shoes: rawSizes.shoeSize } : {}),
    ...(rawSizes.shirtSize && !rawSizes.shirt ? { shirt: rawSizes.shirtSize } : {})
  };

  return {
    ...student,
    grade: student.grade || student.classGrade || '',
    rollNumber: student.rollNumber || student.rollNo || '',
    satsNumber: student.satsNumber || student.satsNo || '',
    phone: student.phone || student.contact || '',
    guardianPhone: student.guardianPhone || student.guardianContact || '',
    preferredSizes: normalizedSizes
  };
}

export function getStudents() {
  const students = safeGet(STORAGE_KEYS.STUDENTS, null);
  if (!students || !Array.isArray(students) || students.length === 0) {
    const normalizedInitial = INITIAL_STUDENTS.map(normalizeStudent);
    safeSet(STORAGE_KEYS.STUDENTS, normalizedInitial);
    return normalizedInitial;
  }
  return students.map(normalizeStudent);
}

export function saveStudents(students) {
  safeSet(STORAGE_KEYS.STUDENTS, students);
  return students;
}

export function getStudentById(studentId) {
  const students = getStudents();
  return students.find(s => s.id === studentId || s.studentId === studentId || s.satsNumber === studentId) || null;
}

export function addStudent(newStudentData) {
  const students = getStudents();
  const division = newStudentData.division || 'school';
  const requiredItems = getKitItemsForDivision(division);
  
  // Prepare default collectedItems structure
  const collectedItems = {};
  requiredItems.forEach(item => {
    collectedItems[item.id] = {
      isCollected: false,
      collectedAt: null,
      issuedBy: null,
      size: newStudentData.preferredSizes?.[item.id] || null,
      notes: ''
    };
  });

  const student = {
    ...newStudentData,
    id: `std-${Date.now()}-${secureRandomInt(100, 999)}`,
    studentId: sanitizeText(newStudentData.studentId, 40) || `TGIS-2026-${secureRandomInt(100, 999)}`,
    satsNumber: sanitizeText(newStudentData.satsNumber, 40) || `SATS-2026-${secureRandomInt(100000, 999999)}`,
    name: sanitizeText(newStudentData.name, 100) || 'New Student',
    email: sanitizeText(newStudentData.email, 120),
    phone: sanitizeText(newStudentData.phone, 24),
    division: division,
    grade: sanitizeText(newStudentData.grade, 60),
    section: sanitizeText(newStudentData.section, 10) || 'A',
    rollNumber: sanitizeText(newStudentData.rollNumber, 24) || '01',
    voucherCode: `KIT-${division.toUpperCase().substring(0, 3)}-${secureRandomInt(1000, 9999)}`,
    guardianName: sanitizeText(newStudentData.guardianName, 100),
    guardianPhone: sanitizeText(newStudentData.guardianPhone, 24),
    academicYear: '2026-2027',
    preferredSizes: newStudentData.preferredSizes || {},
    collectedItems: collectedItems,
    collectionLogs: []
  };

  const updated = [student, ...students];
  saveStudents(updated);
  
  addAuditLog({
    action: 'STUDENT_ENROLLED',
    studentId: student.id,
    studentName: student.name,
    division: student.division,
    details: `Student enrolled in ${student.division.toUpperCase()} division (${student.grade} - Sec ${student.section})`
  });

  return student;
}

export function updateStudent(studentId, updates) {
  const students = getStudents();
  let updatedRecord = null;
  const updated = students.map(s => {
    if (s.id === studentId) {
      updatedRecord = { ...s, ...updates };
      return updatedRecord;
    }
    return s;
  });

  if (updatedRecord) {
    saveStudents(updated);
    addAuditLog({
      action: 'STUDENT_UPDATED',
      studentId: updatedRecord.id,
      studentName: updatedRecord.name,
      division: updatedRecord.division,
      details: `Student details updated for ${updatedRecord.name}`
    });
  }

  return updatedRecord;
}

export function deleteStudent(studentId) {
  const students = getStudents();
  const target = students.find(s => s.id === studentId);
  const updated = students.filter(s => s.id !== studentId);
  saveStudents(updated);

  if (target) {
    addAuditLog({
      action: 'STUDENT_DELETED',
      studentId: target.id,
      studentName: target.name,
      division: target.division,
      details: `Student record deleted for ${target.name} (${target.studentId})`
    });
  }

  return updated;
}

// ---------------------------------------------------------------------------
// Kit Distribution Actions (Admin / Issue Counter)
// ---------------------------------------------------------------------------

/**
 * Issues kit items to a student
 * @param {string} studentId
 * @param {Array<string>} itemIds - e.g. ['bag', 'uniform', 'shoes']
 * @param {Object} options - { staffName, sizes: { uniform: '32 (M)', shoes: 'UK 6' }, notes: '' }
 */
export function issueStudentItems(studentId, itemIds = [], options = {}) {
  const students = getStudents();
  const student = students.find(s => s.id === studentId);
  if (!student) {
    throw new Error(`Student with ID ${studentId} not found.`);
  }

  const staffName = options.staffName || 'Counter Admin';
  const now = new Date().toISOString();
  const division = student.division;
  const inventory = getInventory();

  const updatedCollectedItems = { ...(student.collectedItems || {}) };
  const newlyIssuedItems = [];

  itemIds.forEach(itemId => {
    const existing = updatedCollectedItems[itemId] || {};
    const wasAlreadyCollected = existing.isCollected;

    // Record size chosen at desk or take preferred size
    const chosenSize = options.sizes?.[itemId] || existing.size || student.preferredSizes?.[itemId] || null;

    updatedCollectedItems[itemId] = {
      isCollected: true,
      collectedAt: existing.collectedAt || now,
      issuedBy: staffName,
      size: chosenSize,
      notes: options.notes || existing.notes || 'Issued at Distribution Desk'
    };

    if (!wasAlreadyCollected) {
      newlyIssuedItems.push(itemId);
      // Deduct from inventory
      if (inventory[division] && inventory[division][itemId]) {
        inventory[division][itemId].issued = (inventory[division][itemId].issued || 0) + 1;
        if (inventory[division][itemId].totalStock > 0) {
          inventory[division][itemId].totalStock = Math.max(0, inventory[division][itemId].totalStock - 1);
        }
      }
    }
  });

  // Create log entry on student
  const studentLogEntry = {
    timestamp: now,
    issuedBy: staffName,
    itemsIssued: newlyIssuedItems.length > 0 ? newlyIssuedItems : itemIds,
    notes: options.notes || 'Materials issued at distribution counter'
  };

  const updatedLogs = [studentLogEntry, ...(student.collectionLogs || [])];

  const updatedStudent = {
    ...student,
    collectedItems: updatedCollectedItems,
    collectionLogs: updatedLogs
  };

  // Re-calculate progress
  const progress = calculateStudentKitProgress(updatedStudent);

  const updatedStudents = students.map(s => (s.id === studentId ? updatedStudent : s));
  saveStudents(updatedStudents);
  saveInventory(inventory);

  // Global audit log
  addAuditLog({
    action: 'KIT_ITEMS_ISSUED',
    studentId: student.id,
    studentName: student.name,
    division: student.division,
    details:
      newlyIssuedItems.length > 0
        ? `Issued ${newlyIssuedItems.length} item${newlyIssuedItems.length === 1 ? '' : 's'} (${newlyIssuedItems.join(', ')}) to ${student.name} by ${staffName}. Overall status: ${progress.status}`
        : `Updated kit item details (${itemIds.join(', ')}) for ${student.name} by ${staffName}. Overall status: ${progress.status}`
  });

  return { student: updatedStudent, progress, newlyIssuedItems };
}

/**
 * Reset a student's kit items (e.g. for returns or corrections)
 */
export function resetStudentKit(studentId, staffName = 'Store Admin') {
  const students = getStudents();
  const student = students.find(s => s.id === studentId);
  if (!student) return null;

  const division = student.division;
  const inventory = getInventory();
  const requiredItems = getKitItemsForDivision(division);

  // Return items to inventory
  requiredItems.forEach(item => {
    if (student.collectedItems?.[item.id]?.isCollected) {
      if (inventory[division] && inventory[division][item.id]) {
        inventory[division][item.id].issued = Math.max(0, (inventory[division][item.id].issued || 1) - 1);
        inventory[division][item.id].totalStock += 1;
      }
    }
  });

  const resetItems = {};
  requiredItems.forEach(item => {
    resetItems[item.id] = {
      isCollected: false,
      collectedAt: null,
      issuedBy: null,
      size: student.preferredSizes?.[item.id] || null,
      notes: ''
    };
  });

  const now = new Date().toISOString();
  const logEntry = {
    timestamp: now,
    issuedBy: staffName,
    itemsIssued: ['ALL_RESET'],
    notes: 'Kit status reset to Pending by administrator'
  };

  const updatedStudent = {
    ...student,
    collectedItems: resetItems,
    collectionLogs: [logEntry, ...(student.collectionLogs || [])]
  };

  const updatedStudents = students.map(s => (s.id === studentId ? updatedStudent : s));
  saveStudents(updatedStudents);
  saveInventory(inventory);

  addAuditLog({
    action: 'KIT_RESET',
    studentId: student.id,
    studentName: student.name,
    division: student.division,
    details: `All kit items for ${student.name} reset to pending by ${staffName}`
  });

  return updatedStudent;
}

// ---------------------------------------------------------------------------
// Inventory Methods
// ---------------------------------------------------------------------------

export function getInventory() {
  const inv = safeGet(STORAGE_KEYS.INVENTORY, null);
  if (!inv) {
    safeSet(STORAGE_KEYS.INVENTORY, INITIAL_INVENTORY);
    return INITIAL_INVENTORY;
  }
  return inv;
}

export function saveInventory(inventory) {
  safeSet(STORAGE_KEYS.INVENTORY, inventory);
  return inventory;
}

export function adjustInventoryItem(division, itemId, totalStock, reserved = null) {
  const inv = getInventory();
  if (!inv[division]) inv[division] = {};
  if (!inv[division][itemId]) {
    inv[division][itemId] = { totalStock: 0, issued: 0, reserved: 0 };
  }

  inv[division][itemId].totalStock = Number(totalStock);
  if (reserved !== null) {
    inv[division][itemId].reserved = Number(reserved);
  }

  saveInventory(inv);

  addAuditLog({
    action: 'INVENTORY_ADJUSTED',
    studentId: null,
    studentName: null,
    division,
    details: `Stock adjusted for [${division.toUpperCase()}] ${itemId}: Available=${totalStock}`
  });

  return inv;
}

export function getKitCatalog() {
  const catalog = safeGet(STORAGE_KEYS.KIT_CATALOG, null);
  if (!catalog || typeof catalog !== 'object') {
    const initialClone = JSON.parse(JSON.stringify(KIT_ITEMS_CATALOG));
    safeSet(STORAGE_KEYS.KIT_CATALOG, initialClone);
    return initialClone;
  }
  return catalog;
}

export function saveKitCatalog(catalog) {
  safeSet(STORAGE_KEYS.KIT_CATALOG, catalog);
  return catalog;
}

export function updateInventoryCatalogAndStock(updatedCatalog, updatedInventory) {
  if (updatedCatalog) {
    saveKitCatalog(updatedCatalog);
  }
  if (updatedInventory) {
    saveInventory(updatedInventory);
  }

  addAuditLog({
    action: 'INVENTORY_DETAILS_UPDATED',
    studentId: null,
    studentName: null,
    division: 'all',
    details: 'Super Admin updated inventory item details and stock levels.'
  });

  return {
    catalog: getKitCatalog(),
    inventory: getInventory()
  };
}

// ---------------------------------------------------------------------------
// Audit Log Methods
// ---------------------------------------------------------------------------

export function getAuditLogs() {
  return safeGet(STORAGE_KEYS.AUDIT_LOGS, [
    {
      id: 'log-seed-1',
      timestamp: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
      action: 'SYSTEM_INITIALIZED',
      studentName: 'System Boot',
      division: 'all',
      details: 'Material & Kit Distribution Module initialized with base stock matrix'
    },
    {
      id: 'log-seed-2',
      timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
      action: 'KIT_ITEMS_ISSUED',
      studentName: 'Aarav Sharma',
      division: 'school',
      details: 'Issued Bag, Books, Uniform, Shoes, Socks to Aarav Sharma (TGIS-2026-081) by Vani Sridhar'
    },
    {
      id: 'log-seed-3',
      timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
      action: 'KIT_ITEMS_ISSUED',
      studentName: 'Sneha Alok',
      division: 'college',
      details: 'Issued Shirt, Bag to Sneha Alok (TPU-2026-104) by Reshma Santhosh. Books pending delivery.'
    }
  ]);
}

export function addAuditLog(entry) {
  const logs = getAuditLogs();
  const logItem = {
    id: `log-${Date.now()}-${secureRandomInt(100, 999)}`,
    timestamp: new Date().toISOString(),
    ...entry
  };
  const updated = [logItem, ...logs].slice(0, 100); // keep last 100
  safeSet(STORAGE_KEYS.AUDIT_LOGS, updated);
  return updated;
}

// ---------------------------------------------------------------------------
// Current User & Session Methods
// ---------------------------------------------------------------------------

export function getUsers() {
  const custom = safeGet(STORAGE_KEYS.CUSTOM_USERS, null);
  if (!custom || !Array.isArray(custom)) {
    safeSet(STORAGE_KEYS.CUSTOM_USERS, INITIAL_USERS);
    return INITIAL_USERS;
  }
  return custom;
}

export function getCurrentUser() {
  const user = safeGet(STORAGE_KEYS.CURRENT_USER, null);
  if (!user) {
    // Default to superadmin for quick local dev, easy to switch
    const defaultUser = INITIAL_USERS[0];
    safeSet(STORAGE_KEYS.CURRENT_USER, defaultUser);
    return defaultUser;
  }
  return user;
}

export function setCurrentUser(user) {
  safeSet(STORAGE_KEYS.CURRENT_USER, user);
  return user;
}

// ---------------------------------------------------------------------------
// Staff Credentials Methods (PBKDF2-SHA256 hashed; zero plaintext storage)
// ---------------------------------------------------------------------------

const DEFAULT_STAFF_DIRECTORY = [
  {
    id: 'local-superadmin',
    name: 'Super Admin',
    email: 'superadmin@local.dev',
    role: 'superadmin',
    roleLabel: 'Super Administrator',
    department: 'Central Institutional Stores'
  },
  {
    id: 'local-admin',
    name: 'Kit Desk Officer',
    email: 'desk.admin@local.dev',
    role: 'admin',
    roleLabel: 'Distribution Admin',
    department: 'Material Issue & Uniform Desk'
  },
  {
    id: 'usr-admin-vani',
    name: 'Vani Sridhar',
    email: 'vani.sridhar@transcendgroup.org',
    role: 'admin',
    roleLabel: 'Distribution Admin',
    department: 'Material Issue & Uniform Desk'
  },
  {
    id: 'usr-admin-reshma',
    name: 'Reshma Santhosh',
    email: 'reshma.santhosh@transcendgroup.org',
    role: 'admin',
    roleLabel: 'Distribution Admin',
    department: 'Divisional Stores'
  }
];

function stripSecretFields(record) {
  if (!record) return null;
  const { password, passwordHash, passwordSalt, ...publicRecord } = record;
  return publicRecord;
}

function removeLegacyPlaintextStorage() {
  try {
    if (localStorage.getItem('overall360_kit_staff_credentials_v1')) {
      localStorage.removeItem('overall360_kit_staff_credentials_v1');
    }
  } catch (e) {}
}

export function getAllStaffCredentials() {
  removeLegacyPlaintextStorage();
  return safeGet(STORAGE_KEYS.STAFF_CREDENTIALS, {});
}

export function getStaffList() {
  const savedMap = getAllStaffCredentials();
  return DEFAULT_STAFF_DIRECTORY.map(base => {
    const saved = savedMap[base.id];
    const merged = saved
      ? {
          ...base,
          ...saved,
          defaultName: saved.defaultName || base.name,
          defaultEmail: saved.defaultEmail || base.email
        }
      : {
          ...base,
          defaultName: base.name,
          defaultEmail: base.email,
          updatedAt: null
        };
    return stripSecretFields(merged);
  });
}

export function getStaffCredentialForUser(user) {
  if (!user?.id) return null;
  const all = getAllStaffCredentials();
  const base = DEFAULT_STAFF_DIRECTORY.find(s => s.id === user.id);
  const saved = all[user.id];
  const merged = saved
    ? {
        ...(base || {}),
        ...saved,
        defaultName: saved.defaultName || base?.name || user.name,
        defaultEmail: saved.defaultEmail || base?.email || user.email
      }
    : {
        id: user.id,
        name: base?.name || user.name,
        email: base?.email || user.email,
        role: base?.role || user.role || 'admin',
        roleLabel: base?.roleLabel || user.roleLabel || 'Staff',
        department: base?.department || user.department || 'Stores',
        defaultName: base?.name || user.name,
        defaultEmail: base?.email || user.email,
        updatedAt: null
      };
  return stripSecretFields(merged);
}

function assertStaffCredentialAuthorization(actorUser, targetUser) {
  if (!actorUser || actorUser.role === 'student') {
    throw new Error('Unauthorized: only staff members can manage credentials.');
  }
  const targetBase = DEFAULT_STAFF_DIRECTORY.find(s => s.id === targetUser?.id);
  const targetRole = targetBase?.role || targetUser?.role;
  if (actorUser.role !== 'superadmin') {
    if (actorUser.id !== targetUser?.id || targetRole === 'superadmin') {
      throw new Error('Forbidden: Distribution Admin can only update their own credentials.');
    }
  }
}

export async function updateStaffCredentials(user, { name, email, currentPassword, newPassword }, actorUser = user) {
  if (!user?.id) {
    throw new Error('Invalid staff account.');
  }
  assertStaffCredentialAuthorization(actorUser, user);

  const all = getAllStaffCredentials();
  const base = DEFAULT_STAFF_DIRECTORY.find(s => s.id === user.id);
  const saved = all[user.id];
  const storedSalt = saved?.passwordSalt || DEMO_BOOTSTRAP_SALT;
  const storedHash = saved?.passwordHash || DEMO_BOOTSTRAP_HASH;

  let nextSalt = storedSalt;
  let nextHash = storedHash;

  if (newPassword) {
    if (!currentPassword) {
      throw new Error('Current password is required to set a new password.');
    }
    const isValid = await verifyPassword(currentPassword, storedSalt, storedHash);
    if (!isValid) {
      throw new Error('Current password is incorrect.');
    }
    const strengthErr = validatePasswordStrength(newPassword);
    if (strengthErr) {
      throw new Error(strengthErr);
    }
    const derived = await hashPassword(newPassword);
    nextSalt = derived.passwordSalt;
    nextHash = derived.passwordHash;
  }

  const trimmedName = sanitizeText(name, 100);
  const trimmedEmail = sanitizeText(email, 120);

  if (!trimmedName) {
    throw new Error('Display name cannot be empty.');
  }
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const updated = {
    ...(base || {}),
    ...(saved || {}),
    id: user.id,
    name: trimmedName,
    email: trimmedEmail,
    passwordSalt: nextSalt,
    passwordHash: nextHash,
    defaultName: saved?.defaultName || base?.name || user.name,
    defaultEmail: saved?.defaultEmail || base?.email || user.email,
    updatedAt: new Date().toISOString()
  };
  delete updated.password;

  all[user.id] = updated;
  safeSet(STORAGE_KEYS.STAFF_CREDENTIALS, all);

  addAuditLog({
    action: 'STAFF_CREDENTIALS_UPDATED',
    studentId: null,
    studentName: updated.name,
    division: 'all',
    details: `Staff credentials updated for ${updated.name} (${maskEmail(updated.email)})${newPassword ? ' including password change' : ''}`
  });

  return stripSecretFields(updated);
}

export async function resetStaffCredentials(user, actorUser = user) {
  if (!user?.id) {
    throw new Error('Invalid staff account.');
  }
  assertStaffCredentialAuthorization(actorUser, user);

  const all = getAllStaffCredentials();
  const base = DEFAULT_STAFF_DIRECTORY.find(s => s.id === user.id);
  const existing = all[user.id];
  const defaultName = base?.name || existing?.defaultName || user.defaultName || user.name;
  const defaultEmail = base?.email || existing?.defaultEmail || user.defaultEmail || user.email;

  const resetRecord = {
    ...(base || {}),
    ...(existing || {}),
    id: user.id,
    name: defaultName,
    email: defaultEmail,
    passwordSalt: DEMO_BOOTSTRAP_SALT,
    passwordHash: DEMO_BOOTSTRAP_HASH,
    defaultName,
    defaultEmail,
    updatedAt: new Date().toISOString()
  };
  delete resetRecord.password;

  all[user.id] = resetRecord;
  safeSet(STORAGE_KEYS.STAFF_CREDENTIALS, all);

  addAuditLog({
    action: 'STAFF_CREDENTIALS_RESET',
    studentId: null,
    studentName: resetRecord.name,
    division: 'all',
    details: `Staff credentials reset to default for ${resetRecord.name} (${maskEmail(resetRecord.email)})`
  });

  return stripSecretFields(resetRecord);
}

// ---------------------------------------------------------------------------
// Reset System State to Factory Defaults
// ---------------------------------------------------------------------------

export function resetToDefaults() {
  localStorage.removeItem(STORAGE_KEYS.STUDENTS);
  localStorage.removeItem(STORAGE_KEYS.INVENTORY);
  localStorage.removeItem(STORAGE_KEYS.KIT_CATALOG);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
  localStorage.removeItem(STORAGE_KEYS.CUSTOM_USERS);
  localStorage.removeItem(STORAGE_KEYS.STAFF_CREDENTIALS);
  localStorage.removeItem('overall360_kit_staff_credentials_v1');

  const initialCatalog = JSON.parse(JSON.stringify(KIT_ITEMS_CATALOG));
  const normalizedStudents = INITIAL_STUDENTS.map(normalizeStudent);
  safeSet(STORAGE_KEYS.STUDENTS, normalizedStudents);
  safeSet(STORAGE_KEYS.INVENTORY, INITIAL_INVENTORY);
  safeSet(STORAGE_KEYS.KIT_CATALOG, initialCatalog);
  safeSet(STORAGE_KEYS.CURRENT_USER, INITIAL_USERS[0]);
  return {
    students: normalizedStudents,
    inventory: INITIAL_INVENTORY,
    catalog: initialCatalog,
    user: INITIAL_USERS[0]
  };
}

