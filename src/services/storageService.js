// =========================================================================
// Storage Service for Material & Kit Distribution Portal
// Manages local state, student records, inventory deduction, and audit log
// =========================================================================

import { INITIAL_USERS, INITIAL_INVENTORY, INITIAL_STUDENTS } from '../data/initialData';
import { getKitItemsForDivision, calculateStudentKitProgress } from '../data/kitConfig';

const STORAGE_KEYS = {
  STUDENTS: 'overall360_kit_students_v1',
  INVENTORY: 'overall360_kit_inventory_v1',
  CURRENT_USER: 'overall360_kit_current_user_v1',
  AUDIT_LOGS: 'overall360_kit_audit_logs_v1',
  CUSTOM_USERS: 'overall360_kit_users_v1'
};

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

export function getStudents() {
  const students = safeGet(STORAGE_KEYS.STUDENTS, null);
  if (!students || !Array.isArray(students) || students.length === 0) {
    safeSet(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    return INITIAL_STUDENTS;
  }
  return students;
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
    id: `std-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    studentId: newStudentData.studentId || `TGIS-2026-${Math.floor(100 + Math.random() * 900)}`,
    satsNumber: newStudentData.satsNumber || `SATS-2026-${Math.floor(100000 + Math.random() * 900000)}`,
    name: newStudentData.name || 'New Student',
    email: newStudentData.email || '',
    phone: newStudentData.phone || '',
    division: division,
    grade: newStudentData.grade || '',
    section: newStudentData.section || 'A',
    rollNumber: newStudentData.rollNumber || '01',
    voucherCode: `KIT-${division.toUpperCase().substring(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`,
    guardianName: newStudentData.guardianName || '',
    guardianPhone: newStudentData.guardianPhone || '',
    academicYear: '2026-2027',
    preferredSizes: newStudentData.preferredSizes || {},
    collectedItems: collectedItems,
    collectionLogs: [],
    ...newStudentData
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
    details: `Issued ${newlyIssuedItems.length} items (${newlyIssuedItems.join(', ')}) to ${student.name} by ${staffName}. Overall status: ${progress.status}`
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
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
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
// Reset System State to Factory Defaults
// ---------------------------------------------------------------------------

export function resetToDefaults() {
  localStorage.removeItem(STORAGE_KEYS.STUDENTS);
  localStorage.removeItem(STORAGE_KEYS.INVENTORY);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
  localStorage.removeItem(STORAGE_KEYS.CUSTOM_USERS);

  safeSet(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
  safeSet(STORAGE_KEYS.INVENTORY, INITIAL_INVENTORY);
  safeSet(STORAGE_KEYS.CURRENT_USER, INITIAL_USERS[0]);
  return {
    students: INITIAL_STUDENTS,
    inventory: INITIAL_INVENTORY,
    user: INITIAL_USERS[0]
  };
}

