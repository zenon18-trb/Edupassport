export type ConfidenceLevel = 'High' | 'Medium';

export interface EvidenceFoundItem {
  topic: string;
  proof_quote: string;
  confidence: ConfidenceLevel;
}

export interface NeedsVerificationItem {
  topic: string;
  uncertainty_reason: string;
  cbse_prerequisite_impact: string;
}

export interface DiagnosticQuizItem {
  question: string;
  skill_tested: string;
}

export interface BridgePriorityPlan {
  recommended_first_step: string;
  estimated_bridge_time: string;
  diagnostic_quiz: DiagnosticQuizItem[];
}

export interface EduPassportAnalysis {
  student_summary: string;
  source_board: string;
  destination_board: string;
  evidence_found: EvidenceFoundItem[];
  needs_verification: NeedsVerificationItem[];
  bridge_priority: BridgePriorityPlan;
}

export type GapDecision = 'Pending' | 'Confirmed Gap' | 'Already Knows';

export interface SavedPassportRecord {
  id: string;
  studentName: string;
  gradeAndSubject?: string;
  createdAt: string;
  approvedAt?: string;
  status: 'Draft Review' | 'Approved by Teacher';
  teacherNotes: string;
  verifiedTopics: Record<string, boolean>;
  gapDecisions?: Record<string, GapDecision>;
  syncedToFirestore?: boolean;
  analysis: EduPassportAnalysis;
  evidenceImagePreview?: string;
  isDemoSeed?: boolean;
}

export interface TransferInputValidationErrors {
  sourceBoard?: string;
  sourceSyllabus?: string;
  destinationBoard?: string;
  destinationSyllabus?: string;
  evidence?: string;
}

export interface TransferInputsPayload {
  sourceBoard: string;
  sourceSyllabus: string;
  destinationBoard: string;
  destinationSyllabus: string;
  evidenceText: string;
  hasEvidenceImage: boolean;
}

export const EDUPASSPORT_SYSTEM_INSTRUCTION = `You are EduPassport, an AI curriculum interoperability assistant built for school teachers. You are NOT a student tutor.

Your job is to analyze three inputs for a transferring student:
1. Source Board Syllabus (e.g., Bihar State Board Class 7 Math)
2. Destination Board Syllabus (e.g., CBSE NCERT Class 7 Math)
3. Student Evidence (uploaded report card, teacher remarks, or math notebook image)

Rules:
- Extract concrete learning evidence from the image/text. Quote exact observations (e.g., "Solved equivalent fractions 2/3 = 4/6 = 8/12 correctly").
- Map topics from the source board to the destination board's upcoming prerequisites.
- SAFETY BY DESIGN: Never guess mastery. If evidence is missing, incomplete, or ambiguous, place the topic under "needs_verification" and clearly state the uncertainty reason for the teacher.
- Always generate a concise, prioritized "bridge_priority" plan (including a 3-question diagnostic prerequisite quiz) that a teacher can review and approve.
- Return ONLY valid JSON matching the required schema.`;

export const EDUPASSPORT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    student_summary: { type: 'string' },
    source_board: { type: 'string' },
    destination_board: { type: 'string' },
    evidence_found: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          proof_quote: { type: 'string' },
          confidence: { type: 'string', enum: ['High', 'Medium'] },
        },
        required: ['topic', 'proof_quote', 'confidence'],
      },
    },
    needs_verification: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          uncertainty_reason: { type: 'string' },
          cbse_prerequisite_impact: { type: 'string' },
        },
        required: ['topic', 'uncertainty_reason', 'cbse_prerequisite_impact'],
      },
    },
    bridge_priority: {
      type: 'object',
      properties: {
        recommended_first_step: { type: 'string' },
        estimated_bridge_time: { type: 'string' },
        diagnostic_quiz: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              skill_tested: { type: 'string' },
            },
            required: ['question', 'skill_tested'],
          },
        },
      },
      required: [
        'recommended_first_step',
        'estimated_bridge_time',
        'diagnostic_quiz',
      ],
    },
  },
  required: [
    'student_summary',
    'source_board',
    'destination_board',
    'evidence_found',
    'needs_verification',
    'bridge_priority',
  ],
} as const;

export function validateTransferInputs(
  input: TransferInputsPayload
): TransferInputValidationErrors {
  const errors: TransferInputValidationErrors = {};

  if (!input.sourceBoard.trim()) {
    errors.sourceBoard = 'Enter the source school board name.';
  }
  if (input.sourceSyllabus.trim().length < 20) {
    errors.sourceSyllabus =
      'Provide the source board syllabus (at least 20 characters).';
  }
  if (!input.destinationBoard.trim()) {
    errors.destinationBoard = 'Enter the destination school board name.';
  }
  if (input.destinationSyllabus.trim().length < 20) {
    errors.destinationSyllabus =
      'Provide the destination board syllabus (at least 20 characters).';
  }
  if (!input.hasEvidenceImage && input.evidenceText.trim().length < 10) {
    errors.evidence =
      'Upload a report card/notebook image or enter student remarks (at least 10 characters).';
  }

  return errors;
}

export function stripMarkdownCodeFence(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

export function parseAndValidateAnalysis(rawText: string): EduPassportAnalysis {
  const cleaned = stripMarkdownCodeFence(rawText);
  if (!cleaned) {
    throw new Error('Model returned an empty response.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('Model output was not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Model output must be a JSON object.');
  }

  const obj = parsed as Record<string, unknown>;
  const requiredTop = [
    'student_summary',
    'source_board',
    'destination_board',
    'evidence_found',
    'needs_verification',
    'bridge_priority',
  ];

  for (const key of requiredTop) {
    if (!(key in obj)) {
      throw new Error(`Missing required field: ${key}`);
    }
  }

  if (
    typeof obj.student_summary !== 'string' ||
    typeof obj.source_board !== 'string' ||
    typeof obj.destination_board !== 'string'
  ) {
    throw new Error('Summary and board identifiers must be strings.');
  }

  if (!Array.isArray(obj.evidence_found)) {
    throw new Error('evidence_found must be an array.');
  }

  const evidence_found: EvidenceFoundItem[] = obj.evidence_found.map(
    (item, idx) => {
      if (!item || typeof item !== 'object') {
        throw new Error(`evidence_found[${idx}] must be an object.`);
      }
      const rec = item as Record<string, unknown>;
      if (
        typeof rec.topic !== 'string' ||
        typeof rec.proof_quote !== 'string' ||
        (rec.confidence !== 'High' && rec.confidence !== 'Medium')
      ) {
        throw new Error(`evidence_found[${idx}] has invalid fields.`);
      }
      return {
        topic: rec.topic,
        proof_quote: rec.proof_quote,
        confidence: rec.confidence,
      };
    }
  );

  if (!Array.isArray(obj.needs_verification)) {
    throw new Error('needs_verification must be an array.');
  }

  const needs_verification: NeedsVerificationItem[] =
    obj.needs_verification.map((item, idx) => {
      if (!item || typeof item !== 'object') {
        throw new Error(`needs_verification[${idx}] must be an object.`);
      }
      const rec = item as Record<string, unknown>;
      if (
        typeof rec.topic !== 'string' ||
        typeof rec.uncertainty_reason !== 'string' ||
        typeof rec.cbse_prerequisite_impact !== 'string'
      ) {
        throw new Error(`needs_verification[${idx}] has invalid fields.`);
      }
      return {
        topic: rec.topic,
        uncertainty_reason: rec.uncertainty_reason,
        cbse_prerequisite_impact: rec.cbse_prerequisite_impact,
      };
    });

  if (!obj.bridge_priority || typeof obj.bridge_priority !== 'object') {
    throw new Error('bridge_priority must be an object.');
  }
  const bp = obj.bridge_priority as Record<string, unknown>;
  if (
    typeof bp.recommended_first_step !== 'string' ||
    typeof bp.estimated_bridge_time !== 'string' ||
    !Array.isArray(bp.diagnostic_quiz)
  ) {
    throw new Error('bridge_priority is missing required fields.');
  }

  const diagnostic_quiz: DiagnosticQuizItem[] = bp.diagnostic_quiz.map(
    (q, idx) => {
      if (!q || typeof q !== 'object') {
        throw new Error(`diagnostic_quiz[${idx}] must be an object.`);
      }
      const rec = q as Record<string, unknown>;
      if (
        typeof rec.question !== 'string' ||
        typeof rec.skill_tested !== 'string'
      ) {
        throw new Error(`diagnostic_quiz[${idx}] has invalid fields.`);
      }
      return {
        question: rec.question,
        skill_tested: rec.skill_tested,
      };
    }
  );

  return {
    student_summary: obj.student_summary,
    source_board: obj.source_board,
    destination_board: obj.destination_board,
    evidence_found,
    needs_verification,
    bridge_priority: {
      recommended_first_step: bp.recommended_first_step,
      estimated_bridge_time: bp.estimated_bridge_time,
      diagnostic_quiz,
    },
  };
}

export function computePassportMetrics(
  analysis: EduPassportAnalysis,
  verifiedTopics: Record<string, boolean>
) {
  const verifiedEvidenceCount = analysis.evidence_found.length;
  const totalFlags = analysis.needs_verification.length;
  const resolvedFlags = analysis.needs_verification.filter(
    (item) => Boolean(verifiedTopics[item.topic])
  ).length;
  const pendingVerificationCount = Math.max(0, totalFlags - resolvedFlags);
  const quizCount = analysis.bridge_priority.diagnostic_quiz.length;

  return {
    verifiedEvidenceCount,
    totalFlags,
    resolvedFlags,
    pendingVerificationCount,
    quizCount,
  };
}
