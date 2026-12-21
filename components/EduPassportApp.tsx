'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import TopNav from './TopNav';
import StepProgressBar from './StepProgressBar';
import TransferInputPacket from './TransferInputPacket';
import AnalyzingStage from './AnalyzingStage';
import BridgePassportView from './BridgePassportView';
import SavedProfilesDrawer from './SavedProfilesDrawer';
import EvidenceLightbox from './EvidenceLightbox';
import {
  CurriculumBridgeShowcase,
  EducationParallaxHero,
} from './EducationParallaxHero';
import {
  BIHAR_BOARD_CLASS7_SYLLABUS,
  CBSE_NCERT_CLASS7_SYLLABUS,
  INITIAL_DEMO_PASSPORT,
  SAMPLE_EVIDENCE_NOTES,
  SAMPLE_STUDENT_IMAGE_PATH,
} from '@/lib/board-presets';
import {
  type EduPassportAnalysis,
  type GapDecision,
  type SavedPassportRecord,
  type TransferInputValidationErrors,
  validateTransferInputs,
} from '@/lib/edupassport-schema';
import {
  auth,
  logOutFirebase,
  signInWithGoogle,
  testFirestoreConnection,
} from '@/lib/firebase-client';
import {
  deleteTransitionProfileFromFirestore,
  listUserTransitionProfiles,
  saveTransitionProfileToFirestore,
} from '@/lib/firestore-profiles';

const STORAGE_KEY = 'edupassport_saved_records_v1';

export default function EduPassportApp() {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);

  // Step 1 form inputs (pre-filled with Bihar -> CBSE sample student)
  const [studentName, setStudentName] = useState('Aarav Kumar - Synthetic');
  const [gradeAndSubject, setGradeAndSubject] = useState('Class 7 Mathematics');
  const [sourceBoard, setSourceBoard] = useState(
    'Bihar State Board (SCERT / BTBC) - Class 7 Math'
  );
  const [sourceSyllabus, setSourceSyllabus] = useState(
    BIHAR_BOARD_CLASS7_SYLLABUS
  );
  const [destinationBoard, setDestinationBoard] = useState(
    'CBSE (NCERT) - Class 7 Math'
  );
  const [destinationSyllabus, setDestinationSyllabus] = useState(
    CBSE_NCERT_CLASS7_SYLLABUS
  );
  const [evidenceText, setEvidenceText] = useState(SAMPLE_EVIDENCE_NOTES);
  const [imagePreviewSrc, setImagePreviewSrc] = useState<string | null>(
    SAMPLE_STUDENT_IMAGE_PATH
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] =
    useState<TransferInputValidationErrors>({});

  // Review, Saved Drawer & Firebase state
  const [activeRecord, setActiveRecord] = useState<SavedPassportRecord | null>(
    INITIAL_DEMO_PASSPORT
  );
  const [savedRecords, setSavedRecords] = useState<SavedPassportRecord[]>([
    INITIAL_DEMO_PASSPORT,
  ]);
  const [user, setUser] = useState<User | null>(null);
  const [isSyncingFirestore, setIsSyncingFirestore] = useState(false);
  const [isSavingFirestore, setIsSavingFirestore] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hydrate localStorage asynchronously + subscribe to Firebase Auth
  useEffect(() => {
    testFirestoreConnection();

    const timer = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedPassportRecord[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSavedRecords(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) return;

      setIsSyncingFirestore(true);
      setFirestoreError(null);
      try {
        const cloudRecords = await listUserTransitionProfiles(nextUser.uid);
        setSavedRecords((prev) => {
          const cloudIds = new Set(cloudRecords.map((c) => c.id));
          const localOnly = prev.filter((p) => !cloudIds.has(p.id));
          const merged = [...cloudRecords, ...localOnly];
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore quota
          }
          return merged;
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to load profiles from Firestore.';
        setFirestoreError(msg);
      } finally {
        setIsSyncingFirestore(false);
      }
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const persistLocalRecords = (next: SavedPassportRecord[]) => {
    setSavedRecords(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3400);
  };

  const handleLoadSampleStudent = () => {
    setStudentName('Aarav Kumar - Synthetic');
    setGradeAndSubject('Class 7 Mathematics');
    setSourceBoard('Bihar State Board (SCERT / BTBC) - Class 7 Math');
    setSourceSyllabus(BIHAR_BOARD_CLASS7_SYLLABUS);
    setDestinationBoard('CBSE (NCERT) - Class 7 Math');
    setDestinationSyllabus(CBSE_NCERT_CLASS7_SYLLABUS);
    setEvidenceText(SAMPLE_EVIDENCE_NOTES);
    setImagePreviewSrc(SAMPLE_STUDENT_IMAGE_PATH);
    setUploadedFileName(null);
    setValidationErrors({});
    setApiError(null);
    setActiveRecord(INITIAL_DEMO_PASSPORT);
    setActiveStep(1);
    showToast('Loaded sample transfer packet for Aarav Kumar.');
  };

  const handlePreviewSampleReport = () => {
    setActiveRecord(INITIAL_DEMO_PASSPORT);
    setApiError(null);
    setActiveStep(3);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const scrollToIntake = () => {
    const el = document.getElementById('intake-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAnalyze = async () => {
    const errors = validateTransferInputs({
      sourceBoard,
      sourceSyllabus,
      destinationBoard,
      destinationSyllabus,
      evidenceText,
      hasEvidenceImage: Boolean(imagePreviewSrc),
    });

    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setApiError(null);
    setActiveStep(2);

    try {
      const isSampleImage = imagePreviewSrc === SAMPLE_STUDENT_IMAGE_PATH;
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          gradeAndSubject,
          sourceBoard,
          sourceSyllabus,
          destinationBoard,
          destinationSyllabus,
          evidenceText,
          imageDataUrl:
            imagePreviewSrc && !isSampleImage ? imagePreviewSrc : null,
          useSampleImage: isSampleImage,
        }),
      });

      const data = (await response.json()) as {
        analysis?: EduPassportAnalysis;
        error?: string;
      };

      if (!response.ok || !data.analysis) {
        throw new Error(
          data.error || 'Unable to complete analysis. Please try again.'
        );
      }

      const newRecord: SavedPassportRecord = {
        id: `passport-${Date.now()}`,
        studentName: studentName.trim() || 'Transferring Student',
        gradeAndSubject,
        createdAt: new Date().toISOString(),
        status: 'Draft Review',
        teacherNotes: '',
        verifiedTopics: {},
        gapDecisions: {},
        analysis: data.analysis,
        evidenceImagePreview: imagePreviewSrc ?? undefined,
      };

      setActiveRecord(newRecord);
      persistLocalRecords([newRecord, ...savedRecords]);
      setActiveStep(3);
      showToast('Transition analysis ready for teacher review.');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unexpected analysis error.';
      setApiError(message);
      setActiveStep(1);
    }
  };

  const upsertActiveRecord = (updated: SavedPassportRecord) => {
    setActiveRecord(updated);
    const exists = savedRecords.some((r) => r.id === updated.id);
    const nextList = exists
      ? savedRecords.map((r) => (r.id === updated.id ? updated : r))
      : [updated, ...savedRecords];
    persistLocalRecords(nextList);
  };

  const handleSetGapDecision = (topic: string, decision: GapDecision) => {
    if (!activeRecord) return;
    const nextDecisions = {
      ...(activeRecord.gapDecisions ?? {}),
      [topic]: decision,
    };
    const nextVerified = {
      ...activeRecord.verifiedTopics,
      [topic]: decision === 'Already Knows' || decision === 'Confirmed Gap',
    };
    upsertActiveRecord({
      ...activeRecord,
      gapDecisions: nextDecisions,
      verifiedTopics: nextVerified,
    });
  };

  const handleUpdateQuizQuestion = (index: number, nextQuestion: string) => {
    if (!activeRecord) return;
    const nextQuiz = activeRecord.analysis.bridge_priority.diagnostic_quiz.map(
      (q, i) => (i === index ? { ...q, question: nextQuestion } : q)
    );
    upsertActiveRecord({
      ...activeRecord,
      analysis: {
        ...activeRecord.analysis,
        bridge_priority: {
          ...activeRecord.analysis.bridge_priority,
          diagnostic_quiz: nextQuiz,
        },
      },
    });
    showToast(`Diagnostic question Q${index + 1} updated.`);
  };

  const handleUpdateTeacherNotes = (notes: string) => {
    if (!activeRecord) return;
    upsertActiveRecord({
      ...activeRecord,
      teacherNotes: notes,
    });
  };

  const handleSignInGoogle = async () => {
    setFirestoreError(null);
    try {
      await signInWithGoogle();
      showToast('Signed in with Google. Profiles will sync to Firestore.');
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in failed.';
      setFirestoreError(msg);
    }
  };

  const handleSignOut = async () => {
    await logOutFirebase();
    showToast('Signed out of Firebase.');
  };

  const handleApproveBridgePlan = async () => {
    if (!activeRecord) return;
    let approved: SavedPassportRecord = {
      ...activeRecord,
      status: 'Approved by Teacher',
      approvedAt: new Date().toISOString(),
    };

    if (user) {
      setIsSavingFirestore(true);
      setFirestoreError(null);
      try {
        await saveTransitionProfileToFirestore(user.uid, approved);
        approved = { ...approved, syncedToFirestore: true };
        showToast('Transition plan approved & saved to Firebase Firestore.');
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Saved locally, but Firestore sync failed.';
        setFirestoreError(msg);
        showToast('Transition plan approved locally.');
      } finally {
        setIsSavingFirestore(false);
      }
    } else {
      showToast('Transition plan approved and saved to Saved Demo Profiles.');
    }

    upsertActiveRecord(approved);
  };

  const handleOpenSavedRecord = (record: SavedPassportRecord) => {
    setStudentName(record.studentName);
    setGradeAndSubject(record.gradeAndSubject || 'Class 7 Mathematics');
    setSourceBoard(record.analysis.source_board);
    setDestinationBoard(record.analysis.destination_board);
    if (record.evidenceImagePreview) {
      setImagePreviewSrc(record.evidenceImagePreview);
    }
    setActiveRecord(record);
    setApiError(null);
    setValidationErrors({});
    setActiveStep(3);
  };

  const handleDeleteRecord = async (record: SavedPassportRecord) => {
    const next = savedRecords.filter((r) => r.id !== record.id);
    persistLocalRecords(next);
    if (activeRecord?.id === record.id) {
      setActiveRecord(null);
      setActiveStep(1);
    }
    if (user && record.syncedToFirestore) {
      try {
        await deleteTransitionProfileFromFirestore(record.id);
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Failed to delete from cloud.';
        setFirestoreError(msg);
      }
    }
    showToast(`Removed '${record.studentName}' from saved profiles.`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F6F7F4] text-[#0F1D16] print:bg-white print:text-slate-900">
        <TopNav
          activeStep={activeStep}
          canViewStep3={Boolean(activeRecord)}
          onGoToStep={(step) => {
            setActiveStep(step);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onLoadSampleStudent={handleLoadSampleStudent}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          savedCount={savedRecords.length}
        />

        {activeStep === 1 && (
          <EducationParallaxHero
            onStartAudit={scrollToIntake}
            onPreviewSampleReport={handlePreviewSampleReport}
          />
        )}

        <div
          id={activeStep === 1 ? 'intake-workspace' : undefined}
          className={activeStep === 1 ? 'scroll-mt-20' : undefined}
        >
          <StepProgressBar
            activeStep={activeStep}
            canViewStep3={Boolean(activeRecord)}
            onSelectStep={(step) => {
              setActiveStep(step);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        </div>

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="mx-auto mt-3 max-w-[1400px] px-4 sm:px-6 lg:px-8 print:hidden"
            >
              <div className="flex items-center gap-2 rounded-xl border border-[#B7DEC5] bg-[#EBF7F0] px-4 py-2.5 text-xs font-medium text-[#14532D]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                <span>{toastMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {firestoreError && (
            <motion.div
              key="firestore-error"
              role="alert"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="mx-auto mt-3 max-w-[1400px] px-4 sm:px-6 lg:px-8 print:hidden"
            >
              <div className="flex items-center gap-2 rounded-xl border border-[#F1D49E] bg-[#FEF8EC] px-4 py-2.5 text-xs font-medium text-[#B45309]">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{firestoreError}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {activeStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <TransferInputPacket
                  studentName={studentName}
                  onStudentNameChange={setStudentName}
                  gradeAndSubject={gradeAndSubject}
                  onGradeAndSubjectChange={setGradeAndSubject}
                  sourceBoard={sourceBoard}
                  onSourceBoardChange={setSourceBoard}
                  sourceSyllabus={sourceSyllabus}
                  onSourceSyllabusChange={setSourceSyllabus}
                  destinationBoard={destinationBoard}
                  onDestinationBoardChange={setDestinationBoard}
                  destinationSyllabus={destinationSyllabus}
                  onDestinationSyllabusChange={setDestinationSyllabus}
                  evidenceText={evidenceText}
                  onEvidenceTextChange={setEvidenceText}
                  imagePreviewSrc={imagePreviewSrc}
                  uploadedFileName={uploadedFileName}
                  onUploadEvidenceFile={(dataUrl, fileName) => {
                    setImagePreviewSrc(dataUrl);
                    setUploadedFileName(fileName);
                  }}
                  onClearImage={() => {
                    setImagePreviewSrc(null);
                    setUploadedFileName(null);
                  }}
                  onInspectImage={() => setIsLightboxOpen(true)}
                  onAnalyze={handleAnalyze}
                  onPreviewSampleReport={handlePreviewSampleReport}
                  isAnalyzing={false}
                  apiError={apiError}
                  validationErrors={validationErrors}
                />
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <AnalyzingStage
                  sourceBoard={sourceBoard}
                  destinationBoard={destinationBoard}
                />
              </motion.div>
            )}

            {activeStep === 3 && activeRecord && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <BridgePassportView
                  activeRecord={activeRecord}
                  user={user}
                  isSavingFirestore={isSavingFirestore}
                  onBackToStep1={() => setActiveStep(1)}
                  onSetGapDecision={handleSetGapDecision}
                  onUpdateQuizQuestion={handleUpdateQuizQuestion}
                  onUpdateTeacherNotes={handleUpdateTeacherNotes}
                  onSignInGoogle={handleSignInGoogle}
                  onApproveBridgePlan={handleApproveBridgePlan}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {activeStep === 1 && (
          <CurriculumBridgeShowcase
            onStartAudit={scrollToIntake}
            onLoadSampleStudent={handleLoadSampleStudent}
          />
        )}

        <SavedProfilesDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          records={savedRecords}
          user={user}
          isSyncingFirestore={isSyncingFirestore}
          onSignInGoogle={handleSignInGoogle}
          onSignOut={handleSignOut}
          onOpenRecord={handleOpenSavedRecord}
          onDeleteRecord={handleDeleteRecord}
        />

        <EvidenceLightbox
          isOpen={isLightboxOpen}
          onClose={() => setIsLightboxOpen(false)}
          imageSrc={imagePreviewSrc}
          studentName={studentName}
        />
      </div>
    </MotionConfig>
  );
}
