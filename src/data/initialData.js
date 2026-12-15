// =========================================================================
// Initial Mock Data for Material & Kit Distribution Portal
// Realistic pre-seeded student dataset covering School, College, and Degree
// =========================================================================

export const INITIAL_USERS = [
  {
    id: 'usr-superadmin',
    name: 'Prasanna Kumar (Dean)',
    email: 'superadmin@campus.edu',
    role: 'superadmin',
    roleLabel: 'Super Administrator & Dean',
    department: 'Central Institutional Stores',
    badgeClass: 'badge-purple',
    avatar: 'PK',
    canManageInventory: true,
    canIssueKits: false,
    canManageUsers: true
  },
  {
    id: 'usr-admin-vani',
    name: 'Vani Sridhar',
    email: 'vani.sridhar@transcendgroup.org',
    role: 'admin',
    roleLabel: 'Kit Distribution Coordinator',
    department: 'Material Issue & Uniform Desk',
    badgeClass: 'badge-blue',
    avatar: 'VS',
    canManageInventory: false,
    canIssueKits: true,
    canManageUsers: false
  },
  {
    id: 'usr-admin-reshma',
    name: 'Reshma Santhosh',
    email: 'reshma.santhosh@transcendgroup.org',
    role: 'admin',
    roleLabel: 'Store Distribution Officer',
    department: 'Divisional Stores',
    badgeClass: 'badge-blue',
    avatar: 'RS',
    canManageInventory: false,
    canIssueKits: true,
    canManageUsers: false
  },
  {
    id: 'usr-student-school',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@student.transcendgroup.org',
    role: 'student',
    roleLabel: 'School Student',
    studentId: 'TGIS-2026-081',
    division: 'school',
    badgeClass: 'badge-purple',
    avatar: 'AS'
  },
  {
    id: 'usr-student-college',
    name: 'Sneha Alok',
    email: 'sneha.alok@student.transcendgroup.org',
    role: 'student',
    roleLabel: 'PU College Student',
    studentId: 'TPU-2026-104',
    division: 'college',
    badgeClass: 'badge-blue',
    avatar: 'SA'
  },
  {
    id: 'usr-student-degree',
    name: 'Rohan Nair',
    email: 'rohan.nair@student.transcendgroup.org',
    role: 'student',
    roleLabel: 'Degree College Student',
    studentId: 'TDC-2026-015',
    division: 'degree',
    badgeClass: 'badge-emerald',
    avatar: 'RN'
  }
];

export const INITIAL_INVENTORY = {
  school: {
    bag: { totalStock: 450, issued: 280, reserved: 40 },
    books: { totalStock: 500, issued: 310, reserved: 30 },
    uniform: { totalStock: 420, issued: 250, reserved: 50 },
    shoes: { totalStock: 400, issued: 240, reserved: 45 },
    socks: { totalStock: 600, issued: 360, reserved: 60 }
  },
  college: {
    shirt: { totalStock: 800, issued: 520, reserved: 90 },
    bag: { totalStock: 750, issued: 510, reserved: 80 },
    books: { totalStock: 850, issued: 560, reserved: 70 }
  },
  degree: {
    bag: { totalStock: 350, issued: 210, reserved: 35 },
    calculator: { totalStock: 320, issued: 195, reserved: 30 }
  }
};

export const INITIAL_STUDENTS = [
  // =========================================================================
  // SCHOOL STUDENTS (TGIS) — Items: Bag, Books, Uniform, Shoes, Socks
  // =========================================================================
  {
    id: 'STU-SCH-01',
    name: 'Aarav Sharma',
    studentId: 'TGIS-2026-081',
    satsNo: '240581902',
    rollNo: '081',
    division: 'school',
    divisionName: 'School Division (TGIS)',
    classGrade: 'Grade 9B',
    section: 'B',
    stream: 'General',
    gender: 'M',
    contact: '9845123456',
    email: 'aarav.sharma@student.transcendgroup.org',
    guardianName: 'Sunil Sharma',
    guardianContact: '9845123450',
    voucherCode: 'KIT-SCH-8190',
    preferredSizes: { uniformSize: '32 (M)', shoeSize: 'UK 6' },
    collectionCounter: 'Counter A1 - School Admin Block',
    scheduledSlot: 'Mon-Fri 09:30 AM - 01:00 PM',
    collectedItems: {
      bag: { isCollected: true, collectedAt: '2026-11-01 10:15 AM', issuedBy: 'Vani Sridhar', notes: 'Standard backpack handed over' },
      books: { isCollected: true, collectedAt: '2026-11-01 10:15 AM', issuedBy: 'Vani Sridhar', notes: 'Complete 9th grade set' },
      uniform: { isCollected: true, collectedAt: '2026-11-01 10:15 AM', issuedBy: 'Vani Sridhar', size: '32 (M)', notes: 'Regular uniform set with tie' },
      shoes: { isCollected: false, collectedAt: null, issuedBy: null, size: 'UK 6', notes: 'Awaiting size verification' },
      socks: { isCollected: true, collectedAt: '2026-11-01 10:15 AM', issuedBy: 'Vani Sridhar', notes: '2 pairs issued' }
    },
    history: [
      { timestamp: '2026-11-01 10:15 AM', action: 'ISSUED', items: ['bag', 'books', 'uniform', 'socks'], staff: 'Vani Sridhar', note: 'Partial issue: Shoes pending size trial' }
    ]
  },
  {
    id: 'STU-SCH-02',
    name: 'Ananya Deshmukh',
    studentId: 'TGIS-2026-082',
    satsNo: '240581903',
    rollNo: '082',
    division: 'school',
    divisionName: 'School Division (TGIS)',
    classGrade: 'Grade 10A',
    section: 'A',
    stream: 'General',
    gender: 'F',
    contact: '9901456781',
    email: 'ananya.d@student.transcendgroup.org',
    guardianName: 'Rajesh Deshmukh',
    guardianContact: '9901456780',
    voucherCode: 'KIT-SCH-8191',
    preferredSizes: { uniformSize: '30 (S)', shoeSize: 'UK 5' },
    collectionCounter: 'Counter A1 - School Admin Block',
    scheduledSlot: 'Mon-Fri 09:30 AM - 01:00 PM',
    collectedItems: {
      bag: { isCollected: true, collectedAt: '2026-10-28 11:30 AM', issuedBy: 'Reshma Santhosh', notes: 'Checked and confirmed' },
      books: { isCollected: true, collectedAt: '2026-10-28 11:30 AM', issuedBy: 'Reshma Santhosh', notes: '10th Board syllabus' },
      uniform: { isCollected: true, collectedAt: '2026-10-28 11:30 AM', issuedBy: 'Reshma Santhosh', size: '30 (S)', notes: 'Fitted properly' },
      shoes: { isCollected: true, collectedAt: '2026-10-28 11:30 AM', issuedBy: 'Reshma Santhosh', size: 'UK 5', notes: 'Leather formal shoe' },
      socks: { isCollected: true, collectedAt: '2026-10-28 11:30 AM', issuedBy: 'Reshma Santhosh', notes: '2 pairs issued' }
    },
    history: [
      { timestamp: '2026-10-28 11:30 AM', action: 'ISSUED', items: ['bag', 'books', 'uniform', 'shoes', 'socks'], staff: 'Reshma Santhosh', note: 'Full Kit issued successfully' }
    ]
  },
  {
    id: 'STU-SCH-03',
    name: 'Karthik Raja',
    studentId: 'TGIS-2026-083',
    satsNo: '240581904',
    rollNo: '083',
    division: 'school',
    divisionName: 'School Division (TGIS)',
    classGrade: 'Grade 7C',
    section: 'C',
    stream: 'General',
    gender: 'M',
    contact: '9844011223',
    email: 'karthik.raja@student.transcendgroup.org',
    guardianName: 'Sundar Raja',
    guardianContact: '9844011220',
    voucherCode: 'KIT-SCH-8192',
    preferredSizes: { uniformSize: '28 (XS)', shoeSize: 'UK 4' },
    collectionCounter: 'Counter A1 - School Admin Block',
    scheduledSlot: 'Mon-Fri 09:30 AM - 01:00 PM',
    collectedItems: {
      bag: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' },
      books: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' },
      uniform: { isCollected: false, collectedAt: null, issuedBy: null, size: '28 (XS)', notes: '' },
      shoes: { isCollected: false, collectedAt: null, issuedBy: null, size: 'UK 4', notes: '' },
      socks: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' }
    },
    history: []
  },
  {
    id: 'STU-SCH-04',
    name: 'Diya Menon',
    studentId: 'TGIS-2026-084',
    satsNo: '240581905',
    rollNo: '084',
    division: 'school',
    divisionName: 'School Division (TGIS)',
    classGrade: 'Grade 8A',
    section: 'A',
    stream: 'General',
    gender: 'F',
    contact: '9741238910',
    email: 'diya.menon@student.transcendgroup.org',
    guardianName: 'Unnikrishnan Menon',
    guardianContact: '9741238919',
    voucherCode: 'KIT-SCH-8193',
    preferredSizes: { uniformSize: '30 (S)', shoeSize: 'UK 5' },
    collectionCounter: 'Counter A1 - School Admin Block',
    scheduledSlot: 'Mon-Fri 09:30 AM - 01:00 PM',
    collectedItems: {
      bag: { isCollected: true, collectedAt: '2026-11-02 02:40 PM', issuedBy: 'Vani Sridhar', notes: 'Bag collected' },
      books: { isCollected: true, collectedAt: '2026-11-02 02:40 PM', issuedBy: 'Vani Sridhar', notes: 'Book kit collected' },
      uniform: { isCollected: false, collectedAt: null, issuedBy: null, size: '30 (S)', notes: 'Size alteration in progress' },
      shoes: { isCollected: true, collectedAt: '2026-11-02 02:40 PM', issuedBy: 'Vani Sridhar', size: 'UK 5', notes: 'Shoes collected' },
      socks: { isCollected: true, collectedAt: '2026-11-02 02:40 PM', issuedBy: 'Vani Sridhar', notes: '2 pairs collected' }
    },
    history: [
      { timestamp: '2026-11-02 02:40 PM', action: 'ISSUED', items: ['bag', 'books', 'shoes', 'socks'], staff: 'Vani Sridhar', note: 'Uniform pending tailor adjustment' }
    ]
  },
  {
    id: 'STU-SCH-05',
    name: 'Tanvi Hegde',
    studentId: 'TGIS-2026-085',
    satsNo: '240581906',
    rollNo: '085',
    division: 'school',
    divisionName: 'School Division (TGIS)',
    classGrade: 'Grade 6B',
    section: 'B',
    stream: 'General',
    gender: 'F',
    contact: '9481190234',
    email: 'tanvi.h@student.transcendgroup.org',
    guardianName: 'Ganesh Hegde',
    guardianContact: '9481190230',
    voucherCode: 'KIT-SCH-8194',
    preferredSizes: { uniformSize: '28 (XS)', shoeSize: 'UK 3' },
    collectionCounter: 'Counter A1 - School Admin Block',
    scheduledSlot: 'Mon-Fri 09:30 AM - 01:00 PM',
    collectedItems: {
      bag: { isCollected: true, collectedAt: '2026-11-03 10:00 AM', issuedBy: 'Reshma Santhosh', notes: 'Full kit issued' },
      books: { isCollected: true, collectedAt: '2026-11-03 10:00 AM', issuedBy: 'Reshma Santhosh', notes: 'Full kit issued' },
      uniform: { isCollected: true, collectedAt: '2026-11-03 10:00 AM', issuedBy: 'Reshma Santhosh', size: '28 (XS)', notes: 'Full kit issued' },
      shoes: { isCollected: true, collectedAt: '2026-11-03 10:00 AM', issuedBy: 'Reshma Santhosh', size: 'UK 3', notes: 'Full kit issued' },
      socks: { isCollected: true, collectedAt: '2026-11-03 10:00 AM', issuedBy: 'Reshma Santhosh', notes: 'Full kit issued' }
    },
    history: [
      { timestamp: '2026-11-03 10:00 AM', action: 'ISSUED', items: ['bag', 'books', 'uniform', 'shoes', 'socks'], staff: 'Reshma Santhosh', note: 'Full Kit issued successfully' }
    ]
  },

  // =========================================================================
  // COLLEGE (PU) STUDENTS (TPU) — Items: Shirt, Bag, Books
  // =========================================================================
  {
    id: 'STU-COL-01',
    name: 'Sneha Alok',
    studentId: 'TPU-2026-104',
    satsNo: '230198441',
    rollNo: 'PU1-SCI-014',
    division: 'college',
    divisionName: 'PU College Division (TPU)',
    classGrade: '1st PU Science A (PCMB)',
    section: 'A',
    stream: 'Science',
    gender: 'F',
    contact: '9742011994',
    email: 'sneha.alok@student.transcendgroup.org',
    guardianName: 'Alok Kumar',
    guardianContact: '9742011990',
    voucherCode: 'KIT-COL-1040',
    preferredSizes: { shirtSize: '38 (M)' },
    collectionCounter: 'Counter B2 - Main Auditorium Foyer',
    scheduledSlot: 'Mon-Fri 10:00 AM - 04:00 PM',
    collectedItems: {
      shirt: { isCollected: true, collectedAt: '2026-10-30 03:15 PM', issuedBy: 'Prasanna Kumar (Dean)', size: '38 (M)', notes: 'Set of 2 shirts issued' },
      bag: { isCollected: true, collectedAt: '2026-10-30 03:15 PM', issuedBy: 'Prasanna Kumar (Dean)', notes: 'PU College heavy-duty backpack' },
      books: { isCollected: true, collectedAt: '2026-10-30 03:15 PM', issuedBy: 'Prasanna Kumar (Dean)', notes: 'PCMB 1st PU complete text & lab set' }
    },
    history: [
      { timestamp: '2026-10-30 03:15 PM', action: 'ISSUED', items: ['shirt', 'bag', 'books'], staff: 'Prasanna Kumar (Dean)', note: 'Complete College Kit collected' }
    ]
  },
  {
    id: 'STU-COL-02',
    name: 'Nikhil Gowda',
    studentId: 'TPU-2026-105',
    satsNo: '230198442',
    rollNo: 'PU2-COM-022',
    division: 'college',
    divisionName: 'PU College Division (TPU)',
    classGrade: '2nd PU Commerce B (EBAC)',
    section: 'B',
    stream: 'Commerce',
    gender: 'M',
    contact: '9945112233',
    email: 'nikhil.g@student.transcendgroup.org',
    guardianName: 'Manjunath Gowda',
    guardianContact: '9945112230',
    voucherCode: 'KIT-COL-1041',
    preferredSizes: { shirtSize: '40 (L)' },
    collectionCounter: 'Counter B2 - Main Auditorium Foyer',
    scheduledSlot: 'Mon-Fri 10:00 AM - 04:00 PM',
    collectedItems: {
      shirt: { isCollected: false, collectedAt: null, issuedBy: null, size: '40 (L)', notes: 'Stock replenishing next week' },
      bag: { isCollected: true, collectedAt: '2026-11-02 11:45 AM', issuedBy: 'Vani Sridhar', notes: 'Backpack issued' },
      books: { isCollected: true, collectedAt: '2026-11-02 11:45 AM', issuedBy: 'Vani Sridhar', notes: 'Commerce textbooks bundle issued' }
    },
    history: [
      { timestamp: '2026-11-02 11:45 AM', action: 'ISSUED', items: ['bag', 'books'], staff: 'Vani Sridhar', note: 'Shirt size 40 temporarily out of stock' }
    ]
  },
  {
    id: 'STU-COL-03',
    name: 'Pooja Bhat',
    studentId: 'TPU-2026-106',
    satsNo: '230198443',
    rollNo: 'PU1-COM-008',
    division: 'college',
    divisionName: 'PU College Division (TPU)',
    classGrade: '1st PU Commerce A (CEBA)',
    section: 'A',
    stream: 'Commerce',
    gender: 'F',
    contact: '9880192345',
    email: 'pooja.bhat@student.transcendgroup.org',
    guardianName: 'Shankar Bhat',
    guardianContact: '9880192340',
    voucherCode: 'KIT-COL-1042',
    preferredSizes: { shirtSize: '36 (S)' },
    collectionCounter: 'Counter B2 - Main Auditorium Foyer',
    scheduledSlot: 'Mon-Fri 10:00 AM - 04:00 PM',
    collectedItems: {
      shirt: { isCollected: false, collectedAt: null, issuedBy: null, size: '36 (S)', notes: '' },
      bag: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' },
      books: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' }
    },
    history: []
  },
  {
    id: 'STU-COL-04',
    name: 'Aditya Kulkarni',
    studentId: 'TPU-2026-107',
    satsNo: '230198444',
    rollNo: 'PU2-SCI-045',
    division: 'college',
    divisionName: 'PU College Division (TPU)',
    classGrade: '2nd PU Science C (PCMC)',
    section: 'C',
    stream: 'Science',
    gender: 'M',
    contact: '9620456123',
    email: 'aditya.k@student.transcendgroup.org',
    guardianName: 'Prakash Kulkarni',
    guardianContact: '9620456120',
    voucherCode: 'KIT-COL-1043',
    preferredSizes: { shirtSize: '42 (XL)' },
    collectionCounter: 'Counter B2 - Main Auditorium Foyer',
    scheduledSlot: 'Mon-Fri 10:00 AM - 04:00 PM',
    collectedItems: {
      shirt: { isCollected: true, collectedAt: '2026-11-04 01:20 PM', issuedBy: 'Vani Sridhar', size: '42 (XL)', notes: 'Shirt size 42 issued' },
      bag: { isCollected: true, collectedAt: '2026-11-04 01:20 PM', issuedBy: 'Vani Sridhar', notes: 'Backpack issued' },
      books: { isCollected: true, collectedAt: '2026-11-04 01:20 PM', issuedBy: 'Vani Sridhar', notes: 'Computer Science bundle issued' }
    },
    history: [
      { timestamp: '2026-11-04 01:20 PM', action: 'ISSUED', items: ['shirt', 'bag', 'books'], staff: 'Vani Sridhar', note: 'All college items collected' }
    ]
  },
  {
    id: 'STU-COL-05',
    name: 'Meghana Rao',
    studentId: 'TPU-2026-108',
    satsNo: '230198445',
    rollNo: 'PU1-ART-003',
    division: 'college',
    divisionName: 'PU College Division (TPU)',
    classGrade: '1st PU Arts (HEPS)',
    section: 'A',
    stream: 'Arts',
    gender: 'F',
    contact: '9902345678',
    email: 'meghana.rao@student.transcendgroup.org',
    guardianName: 'Venkatesh Rao',
    guardianContact: '9902345670',
    voucherCode: 'KIT-COL-1044',
    preferredSizes: { shirtSize: '38 (M)' },
    collectionCounter: 'Counter B2 - Main Auditorium Foyer',
    scheduledSlot: 'Mon-Fri 10:00 AM - 04:00 PM',
    collectedItems: {
      shirt: { isCollected: false, collectedAt: null, issuedBy: null, size: '38 (M)', notes: '' },
      bag: { isCollected: true, collectedAt: '2026-11-03 12:10 PM', issuedBy: 'Reshma Santhosh', notes: 'Backpack collected' },
      books: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' }
    },
    history: [
      { timestamp: '2026-11-03 12:10 PM', action: 'ISSUED', items: ['bag'], staff: 'Reshma Santhosh', note: 'Student collected backpack only' }
    ]
  },

  // =========================================================================
  // DEGREE STUDENTS (TDC) — Items: Bag, Calculator
  // =========================================================================
  {
    id: 'STU-DEG-01',
    name: 'Rohan Nair',
    studentId: 'TDC-2026-015',
    satsNo: '210984001',
    rollNo: 'BCA-2024-032',
    division: 'degree',
    divisionName: 'Degree College Division (TDC)',
    classGrade: 'BCA 2nd Year (Semester 3)',
    section: 'A',
    stream: 'Computer Applications',
    gender: 'M',
    contact: '9845991122',
    email: 'rohan.nair@student.transcendgroup.org',
    guardianName: 'Mohan Nair',
    guardianContact: '9845991120',
    voucherCode: 'KIT-DEG-0150',
    preferredSizes: {},
    collectionCounter: 'Counter C1 - Academic Block Store',
    scheduledSlot: 'Mon-Fri 11:00 AM - 05:00 PM',
    collectedItems: {
      bag: { isCollected: true, collectedAt: '2026-10-29 04:30 PM', issuedBy: 'Prasanna Kumar (Dean)', notes: 'Executive laptop bag' },
      calculator: { isCollected: true, collectedAt: '2026-10-29 04:30 PM', issuedBy: 'Prasanna Kumar (Dean)', notes: 'Casio fx-991EX ClassWiz with warranty slip' }
    },
    history: [
      { timestamp: '2026-10-29 04:30 PM', action: 'ISSUED', items: ['bag', 'calculator'], staff: 'Prasanna Kumar (Dean)', note: 'Degree academic kit fully collected' }
    ]
  },
  {
    id: 'STU-DEG-02',
    name: 'Kavya Sridhar',
    studentId: 'TDC-2026-016',
    satsNo: '210984002',
    rollNo: 'BCOM-2024-071',
    division: 'degree',
    divisionName: 'Degree College Division (TDC)',
    classGrade: 'B.Com 1st Year (Semester 1)',
    section: 'B',
    stream: 'Commerce',
    gender: 'F',
    contact: '9738112244',
    email: 'kavya.s@student.transcendgroup.org',
    guardianName: 'Sridhar Rao',
    guardianContact: '9738112240',
    voucherCode: 'KIT-DEG-0151',
    preferredSizes: {},
    collectionCounter: 'Counter C1 - Academic Block Store',
    scheduledSlot: 'Mon-Fri 11:00 AM - 05:00 PM',
    collectedItems: {
      bag: { isCollected: true, collectedAt: '2026-11-01 03:00 PM', issuedBy: 'Reshma Santhosh', notes: 'Bag collected' },
      calculator: { isCollected: false, collectedAt: null, issuedBy: null, notes: 'Scientific calculator pending shipment' }
    },
    history: [
      { timestamp: '2026-11-01 03:00 PM', action: 'ISSUED', items: ['bag'], staff: 'Reshma Santhosh', note: 'Bag issued; calculator pending' }
    ]
  },
  {
    id: 'STU-DEG-03',
    name: 'Vishal Reddy',
    studentId: 'TDC-2026-017',
    satsNo: '210984003',
    rollNo: 'BBA-2024-019',
    division: 'degree',
    divisionName: 'Degree College Division (TDC)',
    classGrade: 'BBA 3rd Year (Semester 5)',
    section: 'A',
    stream: 'Management',
    gender: 'M',
    contact: '9632114455',
    email: 'vishal.reddy@student.transcendgroup.org',
    guardianName: 'Pratap Reddy',
    guardianContact: '9632114450',
    voucherCode: 'KIT-DEG-0152',
    preferredSizes: {},
    collectionCounter: 'Counter C1 - Academic Block Store',
    scheduledSlot: 'Mon-Fri 11:00 AM - 05:00 PM',
    collectedItems: {
      bag: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' },
      calculator: { isCollected: false, collectedAt: null, issuedBy: null, notes: '' }
    },
    history: []
  },
  {
    id: 'STU-DEG-04',
    name: 'Shreya Iyer',
    studentId: 'TDC-2026-018',
    satsNo: '210984004',
    rollNo: 'BSC-2024-009',
    division: 'degree',
    divisionName: 'Degree College Division (TDC)',
    classGrade: 'B.Sc 1st Year (Data Science)',
    section: 'A',
    stream: 'Science',
    gender: 'F',
    contact: '9535002233',
    email: 'shreya.iyer@student.transcendgroup.org',
    guardianName: 'Narayan Iyer',
    guardianContact: '9535002230',
    voucherCode: 'KIT-DEG-0153',
    preferredSizes: {},
    collectionCounter: 'Counter C1 - Academic Block Store',
    scheduledSlot: 'Mon-Fri 11:00 AM - 05:00 PM',
    collectedItems: {
      bag: { isCollected: true, collectedAt: '2026-11-04 11:15 AM', issuedBy: 'Vani Sridhar', notes: 'Bag issued' },
      calculator: { isCollected: true, collectedAt: '2026-11-04 11:15 AM', issuedBy: 'Vani Sridhar', notes: 'Casio fx-991EX issued' }
    },
    history: [
      { timestamp: '2026-11-04 11:15 AM', action: 'ISSUED', items: ['bag', 'calculator'], staff: 'Vani Sridhar', note: 'All items collected' }
    ]
  }
];

