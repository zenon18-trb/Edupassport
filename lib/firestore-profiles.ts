'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from './firebase-client';
import type {
  GapDecision,
  SavedPassportRecord,
} from './edupassport-schema';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const COLLECTION_NAME = 'transition_profiles';

function sanitizeId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `profile-${Date.now()}`;
}

export async function listUserTransitionProfiles(
  uid: string
): Promise<SavedPassportRecord[]> {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAtIso =
        data.createdAt && typeof data.createdAt.toDate === 'function'
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();
      const updatedAtIso =
        data.updatedAt && typeof data.updatedAt.toDate === 'function'
          ? data.updatedAt.toDate().toISOString()
          : createdAtIso;
      const gapDecisions = (data.gapDecisions ?? {}) as Record<
        string,
        GapDecision
      >;
      const verifiedTopics: Record<string, boolean> = {};
      for (const [topic, decision] of Object.entries(gapDecisions)) {
        if (decision === 'Already Knows' || decision === 'Confirmed Gap') {
          verifiedTopics[topic] = true;
        }
      }

      return {
        id: d.id,
        studentName: String(data.studentName ?? 'Student'),
        gradeAndSubject: String(data.gradeAndSubject ?? 'Class 7 Mathematics'),
        createdAt: createdAtIso,
        approvedAt:
          data.status === 'Approved by Teacher' ? updatedAtIso : undefined,
        status:
          data.status === 'Approved by Teacher'
            ? 'Approved by Teacher'
            : 'Draft Review',
        teacherNotes: String(data.teacherNotes ?? ''),
        verifiedTopics,
        gapDecisions,
        syncedToFirestore: true,
        analysis: {
          student_summary: String(data.studentSummary ?? ''),
          source_board: String(data.sourceBoard ?? ''),
          destination_board: String(data.destinationBoard ?? ''),
          evidence_found: Array.isArray(data.evidenceFound)
            ? data.evidenceFound
            : [],
          needs_verification: Array.isArray(data.needsVerification)
            ? data.needsVerification
            : [],
          bridge_priority: {
            recommended_first_step: String(data.bridgeFirstStep ?? ''),
            estimated_bridge_time: String(data.estimatedBridgeTime ?? ''),
            diagnostic_quiz: Array.isArray(data.diagnosticQuiz)
              ? data.diagnosticQuiz
              : [],
          },
        },
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function saveTransitionProfileToFirestore(
  uid: string,
  record: SavedPassportRecord
): Promise<string> {
  const safeId = sanitizeId(record.id);
  const path = `${COLLECTION_NAME}/${safeId}`;

  const evidenceFound = record.analysis.evidence_found.slice(0, 30).map((e) => ({
    topic: e.topic.slice(0, 200),
    proof_quote: e.proof_quote.slice(0, 1000),
    confidence: e.confidence,
  }));

  const needsVerification = record.analysis.needs_verification
    .slice(0, 30)
    .map((n) => ({
      topic: n.topic.slice(0, 200),
      uncertainty_reason: n.uncertainty_reason.slice(0, 1000),
      cbse_prerequisite_impact: n.cbse_prerequisite_impact.slice(0, 1000),
    }));

  const diagnosticQuiz = record.analysis.bridge_priority.diagnostic_quiz
    .slice(0, 10)
    .map((q) => ({
      question: q.question.slice(0, 1000),
      skill_tested: q.skill_tested.slice(0, 300),
    }));

  const gapDecisions: Record<string, GapDecision> = {};
  for (const item of needsVerification) {
    const decision = record.gapDecisions?.[item.topic];
    gapDecisions[item.topic] =
      decision === 'Confirmed Gap' || decision === 'Already Knows'
        ? decision
        : 'Pending';
  }

  try {
    await setDoc(doc(db, COLLECTION_NAME, safeId), {
      ownerId: uid,
      studentName: (record.studentName || 'Transferring Student').slice(0, 120),
      gradeAndSubject: (
        record.gradeAndSubject || 'Class 7 Mathematics'
      ).slice(0, 120),
      sourceBoard: (record.analysis.source_board || 'Source Board').slice(
        0,
        160
      ),
      destinationBoard: (
        record.analysis.destination_board || 'Destination Board'
      ).slice(0, 160),
      studentSummary: (record.analysis.student_summary || '').slice(0, 2000),
      teacherNotes: (record.teacherNotes || '').slice(0, 2000),
      status: record.status,
      evidenceFound,
      needsVerification,
      gapDecisions,
      bridgeFirstStep: (
        record.analysis.bridge_priority.recommended_first_step || ''
      ).slice(0, 1000),
      estimatedBridgeTime: (
        record.analysis.bridge_priority.estimated_bridge_time || ''
      ).slice(0, 120),
      diagnosticQuiz,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTransitionProfileFromFirestore(
  profileId: string
): Promise<void> {
  const safeId = sanitizeId(profileId);
  const path = `${COLLECTION_NAME}/${safeId}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
