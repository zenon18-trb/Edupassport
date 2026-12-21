import type { EduPassportAnalysis, SavedPassportRecord } from './edupassport-schema';

export interface SyllabusPreset {
  id: string;
  boardName: string;
  gradeAndSubject: string;
  region: string;
  role: 'source' | 'destination' | 'both';
  syllabusText: string;
}

export const BIHAR_BOARD_CLASS7_SYLLABUS = `BIHAR STATE BOARD (SCERT / BTBC) - CLASS 7 MATHEMATICS SYLLABUS
Medium: Hindi / Bilingual (English Reference Translation)
Academic Session: 2026-27 (Synthetic Sprint Reference)

Chapter 1: Integers (पूर्णांक)
- Introduction to negative and positive integers, number line representation
- Addition and subtraction of integers, properties of integers
- Basic multiplication and division rules

Chapter 2: Fractions (भिन्न)
- Proper, improper, and mixed fractions
- Equivalent fractions (समतुल्य भिन्न) and simplest form
- Comparison and ordering of fractions
- Addition and subtraction of like and unlike fractions
- Note: Complex word problems on fraction division and decimal-fraction conversion are introduced later in Term 2.

Chapter 3: Decimals (दशमलव)
- Place value up to thousandths
- Addition and subtraction of decimals
- Multiplication of decimals by 10, 100, 1000

Chapter 4: Data Handling (आँकड़ों का प्रबंधन)
- Collection of data, tally marks, basic arithmetic mean (औसत)
- Reading simple bar graphs

Chapter 5: Geometry Basics - Lines and Angles (ज्यामितीय आकृतियों की समझ)
- Complementary, supplementary, and vertically opposite angles
- Basic properties of triangles

Chapter 6: Simple Equations (सरल समीकरण)
- Setting up basic one-variable linear equations
- Solving simple equations by balancing method (Term 2)

Chapter 7: Ratio, Proportion & Unitary Method (अनुपात और समानुपात)
- Concept of ratio, equivalent ratios, basic unitary method

Chapter 8: Mensuration - Perimeter and Area (परिमाप और क्षेत्रफल)
- Perimeter and area of squares and rectangles (Term 2)

Chapter 9: Congruence & Symmetry (सर्वांगसमता और सममिति)
- Line symmetry in regular shapes (Term 2)`;

export const CBSE_NCERT_CLASS7_SYLLABUS = `CBSE (NCERT) - CLASS 7 MATHEMATICS SYLLABUS
Academic Session: 2026-27 (Destination Curriculum)

Chapter 1: Integers
- Prerequisites: Number line, basic integer operations
- Topics: Properties of addition, subtraction, multiplication, and division of integers; word problems

Chapter 2: Fractions and Decimals
- Prerequisites: Equivalent fractions, LCM, basic fraction addition/subtraction
- Topics:
  * Multiplication of fractions (fraction by whole number, fraction by fraction, operator 'of')
  * Division of fractions (reciprocal, whole number by fraction, fraction by fraction)
  * Multiplication and division of decimals (including decimal by decimal)

Chapter 3: Data Handling
- Topics: Arithmetic mean, range, mode, median, double bar graphs, basic probability/chance

Chapter 4: Simple Equations
- Topics: Forming equations from statements, solving equations via transposition, real-world applications

Chapter 5: Lines and Angles
- Topics: Pairs of angles, transversal intersecting parallel lines (corresponding, alternate interior angles)

Chapter 6: The Triangle and its Properties
- Topics: Medians, altitudes, exterior angle property, angle sum property, Pythagoras property

Chapter 7: Comparing Quantities
- Topics: Percentage conversion, profit & loss, simple interest

Chapter 8: Rational Numbers
- Prerequisites: Integers + Operations on Fractions
- Topics: Standard form, comparison, operations on rational numbers

Chapter 9: Perimeter and Area
- Topics: Area of parallelogram, triangle, circumference and area of circles

Chapter 10: Algebraic Expressions
- Topics: Terms, factors, coefficients, addition/subtraction of algebraic expressions

Chapter 11: Exponents and Powers
- Topics: Laws of exponents, scientific/standard form`;

export const SYLLABUS_PRESETS: SyllabusPreset[] = [
  {
    id: 'bihar-scert-7',
    boardName: 'Bihar State Board (SCERT / BTBC) - Class 7 Math',
    gradeAndSubject: 'Class 7 Mathematics',
    region: 'Bihar · Bilingual (Hindi / English)',
    role: 'source',
    syllabusText: BIHAR_BOARD_CLASS7_SYLLABUS,
  },
  {
    id: 'cbse-ncert-7',
    boardName: 'CBSE (NCERT) - Class 7 Math',
    gradeAndSubject: 'Class 7 Mathematics',
    region: 'National · NCERT Framework',
    role: 'destination',
    syllabusText: CBSE_NCERT_CLASS7_SYLLABUS,
  },
  {
    id: 'maharashtra-ssc-7',
    boardName: 'Maharashtra State Board (MSBSHSE) - Class 7 Math',
    gradeAndSubject: 'Class 7 Mathematics',
    region: 'Maharashtra · SSC',
    role: 'both',
    syllabusText: `MAHARASHTRA STATE BOARD (MSBSHSE) - CLASS 7 MATHEMATICS
Term 1 & Term 2 Outline:
Chapter 1: Geometrical Constructions (Angle bisectors, perpendicular bisectors, triangle congruence)
Chapter 2: Multiplication and Division of Integers
Chapter 3: HCF and LCM (Prime factorization, GCD)
Chapter 4: Angles and Pairs of Angles (Adjacent, linear pair, vertically opposite)
Chapter 5: Operations on Rational Numbers (Addition, subtraction, multiplication, division)
Chapter 6: Indices (Laws of indices, square root)
Chapter 7: Joint Bar Graphs
Chapter 8: Algebraic Expressions and Operations on them (Term 2)
Chapter 9: Direct Proportion and Inverse Proportion (Term 2)
Chapter 10: Banks and Simple Interest (Term 2)`,
  },
  {
    id: 'icse-cisce-7',
    boardName: 'ICSE (CISCE) - Class 7 Math',
    gradeAndSubject: 'Class 7 Mathematics',
    region: 'National · CISCE',
    role: 'destination',
    syllabusText: `ICSE (CISCE) - CLASS 7 MATHEMATICS SYLLABUS
Unit 1: Number System (Integers, Rational Numbers, Fractions & Decimals, Exponents, Set Concepts)
Unit 2: Ratio, Proportion & Unitary Method (Percentage, Profit/Loss, Simple Interest, Speed-Distance-Time)
Unit 3: Algebra (Algebraic Expressions, Linear Equations in One Variable, Inequalities)
Unit 4: Geometry (Lines & Angles, Parallel Lines with Transversal, Triangles & Pythagoras, Congruence, Symmetry)
Unit 5: Mensuration (Perimeter & Area of Rectangles, Squares, Triangles, Circles)
Unit 6: Data Handling (Mean, Median, Mode, Bar Graphs, Basic Probability)`,
  },
];

export const SAMPLE_STUDENT_IMAGE_PATH =
  '/assets/aistudio/synthetic_student_evidence_43530535.png';

export const SAMPLE_EVIDENCE_NOTES =
  'Student: Aarav Kumar (Synthetic Demo Record) · Transferring mid-term in October 2026 from Rajkiya Madhya Vidyalaya, Patna (Bihar State Board, Hindi/Bilingual Medium) into Class 7 CBSE Section. Attached evidence includes Mid-Term Progress Report and Chapter 2 Classwork Notebook sample.';

export const SAMPLE_REFERENCE_ANALYSIS: EduPassportAnalysis = {
  student_summary:
    'Aarav Kumar is transferring mid-term (October 2026) from Bihar State Board Class 7 (Hindi/Bilingual medium) with strong foundational fluency in Integers (18/20) and Equivalent Fractions, but transferred before Term 2 instruction on Fraction Division, Decimal Multiplication beyond powers of 10, and Simple Equations.',
  source_board: 'Bihar State Board (SCERT / BTBC) - Class 7 Math',
  destination_board: 'CBSE (NCERT) - Class 7 Math',
  evidence_found: [
    {
      topic: 'Integers & Number Line Signs',
      proof_quote:
        'Mid-Term Progress Report: "Mathematics - Ch 1: Integers | 18 / 20 | Strong grasp of number line & signs"',
      confidence: 'High',
    },
    {
      topic: 'Equivalent Fractions',
      proof_quote:
        'Notebook Q1: "Write three equivalent fractions for 2/3: Ans: (2 x 2)/(3 x 2) = 4/6, (2 x 3)/(3 x 3) = 6/9, (2 x 4)/(3 x 4) = 8/12 [Correct! Good work]"',
      confidence: 'High',
    },
    {
      topic: 'Simplifying Fractions to Lowest Form',
      proof_quote:
        'Notebook Q2: "Simplify 12/18 to its lowest form: Ans: Divide numerator & denominator by 6 => 2/3 [Correct]"',
      confidence: 'High',
    },
    {
      topic: 'Decimal Place Value (Intro)',
      proof_quote:
        'Mid-Term Progress Report: "Mathematics - Ch 3: Decimals (Intro) | 12 / 20 | Place value done; multiplication not taught yet"',
      confidence: 'Medium',
    },
  ],
  needs_verification: [
    {
      topic: 'Multiplication of Fractions & Simplifying Products',
      uncertainty_reason:
        'In Notebook Q3, student wrote "(3/4) x (2/5) = 6/20 (stopped here, did not simplify)" and teacher margin note states student "Needs verification and guided practice on operations with fractions".',
      cbse_prerequisite_impact:
        'Required directly in CBSE Ch 2 (Fractions and Decimals: fraction by fraction and operator "of") and Ch 8 (Rational Numbers).',
    },
    {
      topic: 'Division of Fractions & Reciprocals',
      uncertainty_reason:
        'In Notebook Q3, "(3/4) ÷ (1/2) = ??? [Left blank — student unsure about reciprocal]", and Progress Report notes "division pending" before Term 2 transfer.',
      cbse_prerequisite_impact:
        'Core topic in CBSE Ch 2 (Division of fractions using reciprocals) and prerequisite for Ch 7 (Comparing Quantities) & Ch 8 (Rational Numbers).',
    },
    {
      topic: 'Multiplication & Division of Decimals',
      uncertainty_reason:
        'Progress Report explicitly states for Ch 3 Decimals (12/20): "Place value done; multiplication not taught yet", and no notebook work is attached for decimals.',
      cbse_prerequisite_impact:
        'Needed immediately for CBSE Ch 2 (Multiplication and division of decimals, including decimal by decimal).',
    },
    {
      topic: 'Simple Equations, Data Handling & Mensuration',
      uncertainty_reason:
        'Report card footer confirms: "Student transferred before Term 2 (Simple Equations, Fraction Division, Mensuration not yet covered)." No evidence available for Ch 4–9.',
      cbse_prerequisite_impact:
        'Impacts readiness for CBSE Ch 3 (Data Handling: median/mode/probability), Ch 4 (Simple Equations via transposition), and Ch 9 (Perimeter & Area).',
    },
  ],
  bridge_priority: {
    recommended_first_step:
      'Run a 15-minute diagnostic check on fraction multiplication simplification and the reciprocal rule for fraction division, then assign guided practice on CBSE Ch 2 decimal-by-decimal multiplication before starting Rational Numbers.',
    estimated_bridge_time: '3–4 short sessions (90–120 mins total)',
    diagnostic_quiz: [
      {
        question:
          'Multiply 3/4 × 2/5 and express your final answer in simplest (lowest) form.',
        skill_tested:
          'Fraction multiplication & post-product simplification (CBSE Ch 2)',
      },
      {
        question:
          'Find the reciprocal of 1/2, then solve: (3/4) ÷ (1/2).',
        skill_tested:
          'Reciprocal concept & fraction division (CBSE Ch 2)',
      },
      {
        question:
          'Compute 2.4 × 1.5 and explain where the decimal point is placed in the product.',
        skill_tested:
          'Decimal-by-decimal multiplication & place value (CBSE Ch 2)',
      },
    ],
  },
};

export const INITIAL_DEMO_PASSPORT: SavedPassportRecord = {
  id: 'demo-aarav-kumar-2026',
  studentName: 'Aarav Kumar (Synthetic Demo)',
  createdAt: '2026-10-14T09:30:00.000Z',
  status: 'Draft Review',
  teacherNotes:
    'Transferring from Patna (Bihar SCERT Hindi/Bilingual medium). Strong integer & equivalent fraction base; review Q3 reciprocal step in small group.',
  verifiedTopics: {},
  analysis: SAMPLE_REFERENCE_ANALYSIS,
  evidenceImagePreview: SAMPLE_STUDENT_IMAGE_PATH,
  isDemoSeed: true,
};
