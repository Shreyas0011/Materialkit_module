// =========================================================================
// Kit Configuration Matrix across Divisions: School, College, and Degree
// =========================================================================

export const DIVISION_KEYS = {
  SCHOOL: 'school',
  COLLEGE: 'college',
  DEGREE: 'degree'
};

export const DIVISION_META = {
  [DIVISION_KEYS.SCHOOL]: {
    key: DIVISION_KEYS.SCHOOL,
    name: 'School Division',
    shortCode: 'TGIS',
    institution: 'Transcend Global International School',
    badgeClass: 'badge-purple',
    badgeColor: '#7c3aed',
    accentColor: '#8b5cf6',
    classes: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10'],
    counter: 'Counter A1 - School Admin Block'
  },
  [DIVISION_KEYS.COLLEGE]: {
    key: DIVISION_KEYS.COLLEGE,
    name: 'PU College Division',
    shortCode: 'TPU',
    institution: 'Transcend Pre-University College',
    badgeClass: 'badge-blue',
    badgeColor: '#2563eb',
    accentColor: '#3b82f6',
    classes: ['1st PU Science', '1st PU Commerce', '1st PU Arts', '2nd PU Science', '2nd PU Commerce', '2nd PU Arts'],
    counter: 'Counter B2 - Main Auditorium Foyer'
  },
  [DIVISION_KEYS.DEGREE]: {
    key: DIVISION_KEYS.DEGREE,
    name: 'Degree College Division',
    shortCode: 'TDC',
    institution: 'Transcend Degree College',
    badgeClass: 'badge-emerald',
    badgeColor: '#059669',
    accentColor: '#10b981',
    classes: ['B.Com (General)', 'B.Com (A&F)', 'BBA (Finance)', 'BCA (Cloud & AI)', 'B.Sc (Comp Science)'],
    counter: 'Counter C1 - Academic Block Store'
  }
};

/**
 * Kit items specification per division:
 * - School: bag, books, uniform, shoes, socks
 * - College: shirt, bag, books
 * - Degree: bag, calculator
 */
export const KIT_ITEMS_CATALOG = {
  // --- SCHOOL ITEMS ---
  school: [
    {
      id: 'bag',
      name: 'School Bag / Backpack',
      shortName: 'Bag',
      iconName: 'Backpack',
      category: 'Accessories',
      hasSize: false,
      unit: 'Piece',
      description: 'Standard institutional backpack with padded ergonomic straps & reflective safety trim.',
      defaultNotes: 'Standard School Kit'
    },
    {
      id: 'books',
      name: 'Textbooks & Notebooks Kit',
      shortName: 'Books',
      iconName: 'BookOpen',
      category: 'Academics',
      hasSize: false,
      unit: 'Complete Set',
      description: 'Annual textbook syllabus kit, 6 rule notebooks, 2 graph notebooks, and school diary.',
      defaultNotes: 'Full Academic Year Bundle'
    },
    {
      id: 'uniform',
      name: 'School Uniform Set',
      shortName: 'Uniform',
      iconName: 'Shirt',
      category: 'Apparel',
      hasSize: true,
      sizeLabel: 'Uniform Size',
      sizeOptions: ['28 (XS)', '30 (S)', '32 (M)', '34 (L)', '36 (XL)', '38 (XXL)'],
      defaultSize: '32 (M)',
      unit: 'Set (2 Pairs)',
      description: 'Official school uniform set: 2 shirts, 2 trousers/skirts, institutional tie, and belt.',
      defaultNotes: 'Monogrammed Regular Uniform'
    },
    {
      id: 'shoes',
      name: 'School Shoes (Black Formal)',
      shortName: 'Shoes',
      iconName: 'Footprints',
      category: 'Footwear',
      hasSize: true,
      sizeLabel: 'Shoe Size',
      sizeOptions: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9'],
      defaultSize: 'UK 6',
      unit: 'Pair',
      description: 'Black formal leather uniform shoes with anti-skid rubber sole.',
      defaultNotes: 'Action / Bata Uniform Shoes'
    },
    {
      id: 'socks',
      name: 'School Socks (Pair of 2)',
      shortName: 'Socks',
      iconName: 'CheckSquare',
      category: 'Apparel',
      hasSize: false,
      unit: '2 Pairs',
      description: 'Official institutional striped white & navy cotton socks.',
      defaultNotes: 'Cotton Crew Socks'
    }
  ],

  // --- COLLEGE (PU) ITEMS ---
  college: [
    {
      id: 'shirt',
      name: 'College Uniform Shirt',
      shortName: 'Shirt',
      iconName: 'Shirt',
      category: 'Apparel',
      hasSize: true,
      sizeLabel: 'Shirt Size',
      sizeOptions: ['36 (S)', '38 (M)', '40 (L)', '42 (XL)', '44 (XXL)'],
      defaultSize: '38 (M)',
      unit: 'Set (2 Shirts)',
      description: 'Official college uniform shirt with institutional chest crest & reinforced seams.',
      defaultNotes: 'Poly-Cotton Formal Shirt'
    },
    {
      id: 'bag',
      name: 'College Backpack',
      shortName: 'Bag',
      iconName: 'Backpack',
      category: 'Accessories',
      hasSize: false,
      unit: 'Piece',
      description: 'Spacious 3-compartment college backpack with padded 15.6" laptop partition.',
      defaultNotes: 'College Monogram Bag'
    },
    {
      id: 'books',
      name: 'Textbooks & Record Books Kit',
      shortName: 'Books',
      iconName: 'BookOpen',
      category: 'Academics',
      hasSize: false,
      unit: 'Stream Bundle',
      description: 'State Board/NCERT textbooks for selected stream, lab manuals, and ruled record notebooks.',
      defaultNotes: 'Stream-Specific Bundle'
    }
  ],

  // --- DEGREE COLLEGE ITEMS ---
  degree: [
    {
      id: 'bag',
      name: 'Degree College Bag / Laptop Bag',
      shortName: 'Bag',
      iconName: 'Backpack',
      category: 'Accessories',
      hasSize: false,
      unit: 'Piece',
      description: 'Water-resistant executive laptop bag with multi-utility organizer pockets.',
      defaultNotes: 'Degree Executive Bag'
    },
    {
      id: 'calculator',
      name: 'Scientific Calculator',
      shortName: 'Calculator',
      iconName: 'Calculator',
      category: 'Equipment',
      hasSize: false,
      unit: 'Piece',
      description: 'Official exam-approved scientific calculator (Casio fx-991EX ClassWiz or equivalent) with hard slide-on case.',
      defaultNotes: 'Casio fx-991EX with Warranty'
    }
  ]
};

/**
 * Returns the array of configured items for a division ('school' | 'college' | 'degree')
 */
export function getKitItemsForDivision(division) {
  const key = String(division || '').toLowerCase().trim();
  if (key === 'school' || key === 'tgis' || key.includes('school')) {
    return KIT_ITEMS_CATALOG.school;
  }
  if (key === 'degree' || key === 'tdc' || key.includes('degree')) {
    return KIT_ITEMS_CATALOG.degree;
  }
  // default to college
  return KIT_ITEMS_CATALOG.college;
}

/**
 * Calculate kit collection progress for a given student object
 */
export function calculateStudentKitProgress(student) {
  if (!student) return { total: 0, collected: 0, pending: 0, percentage: 0, status: 'PENDING' };

  const division = student.division || 'college';
  const requiredItems = getKitItemsForDivision(division);
  const total = requiredItems.length;

  const itemsMap = student.collectedItems || {};
  let collected = 0;

  requiredItems.forEach(item => {
    if (itemsMap[item.id] && itemsMap[item.id].isCollected) {
      collected += 1;
    }
  });

  const pending = total - collected;
  const percentage = total > 0 ? Math.round((collected / total) * 100) : 0;

  let status = 'PENDING';
  if (collected === total && total > 0) {
    status = 'COLLECTED';
  } else if (collected > 0) {
    status = 'PARTIAL';
  }

  return {
    total,
    collected,
    pending,
    percentage,
    status
  };
}

