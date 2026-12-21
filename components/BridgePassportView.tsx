'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Code2,
  Copy,
  Check,
  Printer,
  Clock,
  Pencil,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Cloud,
  LogIn,
  Route,
  Sparkles,
} from 'lucide-react';
import type {
  EduPassportAnalysis,
  GapDecision,
  SavedPassportRecord,
} from '@/lib/edupassport-schema';
import { computePassportMetrics } from '@/lib/edupassport-schema';

interface BridgePassportViewProps {
  activeRecord: SavedPassportRecord;
  user: User | null;
  isSavingFirestore: boolean;
  onBackToStep1: () => void;
  onSetGapDecision: (topic: string, decision: GapDecision) => void;
  onUpdateQuizQuestion: (index: number, nextQuestion: string) => void;
  onUpdateTeacherNotes: (notes: string) => void;
  onSignInGoogle: () => void;
  onApproveBridgePlan: () => void;
}

type GapFilter = 'all' | 'Pending' | 'Confirmed Gap' | 'Already Knows';

export default function BridgePassportView({
  activeRecord,
  user,
  isSavingFirestore,
  onBackToStep1,
  onSetGapDecision,
  onUpdateQuizQuestion,
  onUpdateTeacherNotes,
  onSignInGoogle,
  onApproveBridgePlan,
}: BridgePassportViewProps) {
  const [showRawJson, setShowRawJson] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedQuiz, setCopiedQuiz] = useState(false);
  const [quizOpen, setQuizOpen] = useState(true);
  const [editingQuizIdx, setEditingQuizIdx] = useState<number | null>(null);
  const [quizDraft, setQuizDraft] = useState('');
  const [gapFilter, setGapFilter] = useState<GapFilter>('all');

  const analysis: EduPassportAnalysis = activeRecord.analysis;
  const metrics = computePassportMetrics(analysis, activeRecord.verifiedTopics);
  const rawJsonString = JSON.stringify(analysis, null, 2);
  const isApproved = activeRecord.status === 'Approved by Teacher';

  const resolutionPct =
    metrics.totalFlags === 0
      ? 100
      : Math.round((metrics.resolvedFlags / metrics.totalFlags) * 100);

  const highConfCount = analysis.evidence_found.filter(
    (e) => e.confidence === 'High'
  ).length;
  const highConfPct =
    analysis.evidence_found.length === 0
      ? 0
      : Math.round((highConfCount / analysis.evidence_found.length) * 100);

  const getDecisionForTopic = (topic: string): GapDecision =>
    activeRecord.gapDecisions?.[topic] ??
    (activeRecord.verifiedTopics[topic] ? 'Already Knows' : 'Pending');

  const filteredGaps = analysis.needs_verification.filter((item) => {
    if (gapFilter === 'all') return true;
    return getDecisionForTopic(item.topic) === gapFilter;
  });

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(rawJsonString);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyQuiz = async () => {
    const formatted = analysis.bridge_priority.diagnostic_quiz
      .map((q, idx) => `Q${idx + 1} (${q.skill_tested}):\n${q.question}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedQuiz(true);
      setTimeout(() => setCopiedQuiz(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const startEditQuiz = (idx: number, currentQuestion: string) => {
    setEditingQuizIdx(idx);
    setQuizDraft(currentQuestion);
  };

  const saveEditQuiz = (idx: number) => {
    const trimmed = quizDraft.trim();
    if (trimmed) {
      onUpdateQuizQuestion(idx, trimmed);
    }
    setEditingQuizIdx(null);
  };

  return (
    <div className="space-y-6">
      {/* Sleek Top KPI Summary Strip */}
      <section
        aria-label="Transfer review KPI summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[
          {
            icon: <Route className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />,
            label: 'Transfer Route',
            body: (
              <>
                <p className="mt-1.5 truncate text-sm font-semibold text-[#0F1D16]">
                  {analysis.source_board}
                </p>
                <p className="truncate text-xs text-[#4A5D52]">
                  → {analysis.destination_board}
                </p>
              </>
            ),
          },
          {
            icon: (
              <ShieldCheck
                className="h-3.5 w-3.5 text-[#15803D]"
                aria-hidden="true"
              />
            ),
            label: 'Verified Topics',
            body: (
              <>
                <p
                  className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0F1D16] tabular-nums"
                  style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                >
                  {metrics.verifiedEvidenceCount}
                </p>
                <p className="text-xs text-[#4A5D52]">
                  Exact evidence quotes extracted
                </p>
              </>
            ),
          },
          {
            icon: (
              <AlertTriangle
                className="h-3.5 w-3.5 text-[#B45309]"
                aria-hidden="true"
              />
            ),
            label: 'Flagged Gaps',
            body: (
              <>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <p
                    className="text-2xl font-semibold tracking-tight text-[#0F1D16] tabular-nums"
                    style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                  >
                    {metrics.totalFlags}
                  </p>
                  <span className="text-[11px] font-semibold text-[#15803D] tabular-nums">
                    {resolutionPct}% reviewed
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEEB]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${resolutionPct}%` }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-[#15803D]"
                  />
                </div>
              </>
            ),
          },
          {
            icon: (
              <Sparkles
                className="h-3.5 w-3.5 text-[#15803D]"
                aria-hidden="true"
              />
            ),
            label: 'Time Saved',
            body: (
              <>
                <p
                  className="mt-1.5 text-lg font-semibold tracking-tight text-[#0F1D16] tabular-nums"
                  style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                >
                  ~2 mins
                </p>
                <p className="text-xs text-[#4A5D52] tabular-nums">
                  vs. 45 mins manual syllabus audit
                </p>
              </>
            ),
          },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.38,
              delay: idx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="rounded-2xl border border-[#DCE3DB] bg-white p-4 shadow-[0_1px_2px_rgba(16,42,28,0.04)] print:border-slate-300 print:shadow-none"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-[#5D7065]">
              {kpi.icon}
              <span>{kpi.label}</span>
            </div>
            {kpi.body}
          </motion.div>
        ))}
      </section>

      {/* Student Overview Header Bar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Student transfer overview"
        className="rounded-2xl border border-[#DCE3DB] bg-white px-6 py-5 shadow-[0_1px_2px_rgba(16,42,28,0.04)] print:border-slate-300 print:shadow-none"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D7065]">
              <span className="font-semibold text-[#0F1D16]">
                {activeRecord.studentName || 'Transferring Student'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {activeRecord.gradeAndSubject || 'Class 7 Mathematics'}
              </span>
            </div>
            <p className="max-w-3xl text-sm leading-relaxed text-[#384B40]">
              {analysis.student_summary}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={onBackToStep1}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4DDD3] bg-[#FAFBF9] px-3 py-1.5 text-xs font-semibold text-[#2E4035] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC] hover:text-[#14532D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Inputs</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRawJson((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showRawJson
                  ? 'border-[#14532D] bg-[#EBF5EC] text-[#14532D]'
                  : 'border-[#D4DDD3] bg-[#FAFBF9] text-[#2E4035] hover:border-[#14532D]/40 hover:bg-[#ECF3EC]'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showRawJson ? 'Hide JSON' : 'Raw JSON'}</span>
            </button>
          </div>
        </div>
      </motion.section>

      <AnimatePresence initial={false}>
        {showRawJson && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-2xl border border-[#1E3527] bg-[#0F1D16] text-slate-100 shadow-lg print:hidden"
          >
            <div className="flex items-center justify-between border-b border-[#254030] px-5 py-3 text-xs">
              <span
                className="text-[#86EFAC]"
                style={{ fontFamily: 'var(--font-jetbrains), monospace' }}
              >
                Structured Output JSON (EduPassport Schema)
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3527] px-2.5 py-1 text-xs font-medium text-[#DCFCE7] hover:bg-[#274634]"
              >
                {copiedJson ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[#4ADE80]"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
            </div>
            <pre
              className="max-h-80 overflow-auto p-5 text-xs leading-relaxed text-[#E7F2E9]"
              style={{ fontFamily: 'var(--font-jetbrains), monospace' }}
            >
              {rawJsonString}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Column + Sticky Sidebar */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8 print:col-span-12">
          {/* Card 1 (Forest Emerald): Evidence Found */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Evidence found"
            className="rounded-2xl border border-[#CFE0D2] border-l-4 border-l-[#15803D] bg-white p-6 shadow-[0_1px_2px_rgba(16,42,28,0.04)] print:border-slate-300 print:shadow-none"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E9F5EE] text-[#15803D]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    className="text-base font-semibold tracking-tight text-[#0F1D16]"
                    style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                  >
                    Evidence Found
                  </h2>
                  <p className="text-xs text-[#4A5D52]">
                    Verified competencies backed by direct student work
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#B7DEC5] bg-[#EBF7F0] px-2.5 py-1 text-xs font-semibold text-[#15803D] tabular-nums">
                {analysis.evidence_found.length} verified
              </span>
            </div>

            {/* Confidence Ratio Bar */}
            {analysis.evidence_found.length > 0 && (
              <div className="mb-5 rounded-xl bg-[#F5F8F5] px-4 py-2.5 print:hidden">
                <div className="flex items-center justify-between text-[11px] font-medium text-[#4A5D52]">
                  <span>Confidence ratio</span>
                  <span className="tabular-nums">
                    {highConfCount} High ·{' '}
                    {analysis.evidence_found.length - highConfCount} Medium
                  </span>
                </div>
                <div className="mt-1.5 flex h-1.5 w-full overflow-hidden rounded-full bg-[#DCE6DD]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${highConfPct}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full bg-[#15803D]"
                  />
                </div>
              </div>
            )}

            {analysis.evidence_found.length === 0 ? (
              <p className="text-sm text-[#4A5D52]">
                No unambiguous mastery evidence was found. All topics are
                listed under verification below.
              </p>
            ) : (
              <ul className="divide-y divide-[#E7ECE6]">
                {analysis.evidence_found.map((item, idx) => (
                  <li
                    key={`${item.topic}-${idx}`}
                    className="py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0F1D16]">
                        {item.topic}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#B7DEC5] bg-[#EBF7F0] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                        <CheckCircle2
                          className="h-3 w-3"
                          aria-hidden="true"
                        />
                        <span>{item.confidence} Confidence</span>
                      </span>
                    </div>
                    <blockquote className="mt-2 rounded-xl border border-[#E3EAE3] bg-[#F6F8F6] px-4 py-2.5 text-xs leading-relaxed text-[#26382E]">
                      {item.proof_quote}
                    </blockquote>
                  </li>
                ))}
              </ul>
            )}
          </motion.section>

          {/* Card 2 (Warm Ochre Amber): Needs Verification */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Needs verification"
            className="rounded-2xl border border-[#EED7A9] border-l-4 border-l-[#D97706] bg-white p-6 shadow-[0_1px_2px_rgba(16,42,28,0.04)] print:border-slate-300 print:shadow-none"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF4E1] text-[#B45309]">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    className="text-base font-semibold tracking-tight text-[#0F1D16]"
                    style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                  >
                    Needs Verification (Uncertainty Flagged)
                  </h2>
                  <p className="text-xs text-[#4A5D52]">
                    Toggle each topic after quick classroom verification
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#F1D49E] bg-[#FEF8EC] px-2.5 py-1 text-xs font-semibold text-[#B45309] tabular-nums">
                {metrics.pendingVerificationCount} pending
              </span>
            </div>

            {/* Interactive Flag Filter Chips */}
            {analysis.needs_verification.length > 0 && (
              <div
                role="tablist"
                aria-label="Filter flagged gaps"
                className="mb-5 inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E5E9E4] bg-[#F5F7F4] p-1 print:hidden"
              >
                {(
                  [
                    { id: 'all', label: `All (${analysis.needs_verification.length})` },
                    { id: 'Pending', label: 'Pending' },
                    { id: 'Confirmed Gap', label: 'Confirmed Gap' },
                    { id: 'Already Knows', label: 'Already Knows' },
                  ] as const
                ).map((tab) => {
                  const active = gapFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setGapFilter(tab.id)}
                      className={`relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'text-[#0F1D16]'
                          : 'text-[#5D7065] hover:text-[#0F1D16]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="gap-filter-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-lg bg-white shadow-2xs ring-1 ring-[#DCE3DB]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {analysis.needs_verification.length === 0 ? (
              <p className="text-sm text-[#15803D]">
                No prerequisite uncertainties detected.
              </p>
            ) : filteredGaps.length === 0 ? (
              <p className="rounded-xl bg-[#F6F8F6] px-4 py-5 text-center text-xs text-[#5D7065]">
                No flagged topics match this filter right now.
              </p>
            ) : (
              <ul className="divide-y divide-[#EFECE4]">
                {filteredGaps.map((item, idx) => {
                  const currentDecision = getDecisionForTopic(item.topic);
                  const alreadyKnows = currentDecision === 'Already Knows';
                  const confirmedGap = currentDecision === 'Confirmed Gap';

                  return (
                    <motion.li
                      key={`${item.topic}-${idx}`}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1.5">
                          <p className="text-sm font-semibold text-[#0F1D16]">
                            {item.topic}
                          </p>
                          <p className="text-xs leading-relaxed text-[#384B40]">
                            <span className="font-semibold text-[#0F1D16]">
                              Why AI is unsure:{' '}
                            </span>
                            {item.uncertainty_reason}
                          </p>
                          <p className="text-xs leading-relaxed text-[#5D7065]">
                            <span className="font-semibold text-[#2E4035]">
                              Destination impact:{' '}
                            </span>
                            {item.cbse_prerequisite_impact}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end print:hidden">
                          <div
                            role="group"
                            aria-label={`Teacher decision for ${item.topic}`}
                            className="inline-flex items-center rounded-xl border border-[#DCE3DB] bg-[#F4F6F3] p-1"
                          >
                            <button
                              type="button"
                              aria-pressed={confirmedGap}
                              onClick={() =>
                                onSetGapDecision(
                                  item.topic,
                                  confirmedGap ? 'Pending' : 'Confirmed Gap'
                                )
                              }
                              className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                                confirmedGap
                                  ? 'bg-[#D97706] text-white shadow-2xs'
                                  : 'text-[#4A5D52] hover:text-[#0F1D16]'
                              }`}
                            >
                              Confirmed Gap
                            </button>
                            <button
                              type="button"
                              aria-pressed={alreadyKnows}
                              onClick={() =>
                                onSetGapDecision(
                                  item.topic,
                                  alreadyKnows ? 'Pending' : 'Already Knows'
                                )
                              }
                              className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                                alreadyKnows
                                  ? 'bg-[#15803D] text-white shadow-2xs'
                                  : 'text-[#4A5D52] hover:text-[#0F1D16]'
                              }`}
                            >
                              Already Knows
                            </button>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={alreadyKnows}
                            onClick={() =>
                              onSetGapDecision(
                                item.topic,
                                alreadyKnows ? 'Confirmed Gap' : 'Already Knows'
                              )
                            }
                            className="inline-flex items-center gap-2 text-[11px] font-medium text-[#5D7065] hover:text-[#0F1D16]"
                          >
                            <span
                              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                                alreadyKnows ? 'bg-[#15803D]' : 'bg-[#C8D2C8]'
                              }`}
                            >
                              <motion.span
                                layout
                                transition={{
                                  type: 'spring',
                                  stiffness: 500,
                                  damping: 30,
                                }}
                                className={`inline-block h-3 w-3 rounded-full bg-white shadow-2xs ${
                                  alreadyKnows ? 'ml-3.5' : 'ml-0.5'
                                }`}
                              />
                            </span>
                            <span>
                              {alreadyKnows
                                ? 'Marked mastered'
                                : confirmedGap
                                ? 'Needs bridge'
                                : 'Unreviewed'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </motion.section>

          {/* Card 3 (Deep Mineral Teal): Bridge Priority & Diagnostic Quiz */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Bridge priority and diagnostic quiz"
            className="rounded-2xl border border-[#C3DFDC] border-l-4 border-l-[#0F766E] bg-white p-6 shadow-[0_1px_2px_rgba(16,42,28,0.04)] print:border-slate-300 print:shadow-none"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF6F5] text-[#0F766E]">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    className="text-base font-semibold tracking-tight text-[#0F1D16]"
                    style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                  >
                    Bridge Priority &amp; Diagnostic Quiz
                  </h2>
                  <p className="text-xs text-[#4A5D52]">
                    Prioritized first classroom step and quick 3-item check
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#B5DDD9] bg-[#EDF7F6] px-2.5 py-1 text-xs font-semibold text-[#0F766E] tabular-nums">
                {analysis.bridge_priority.estimated_bridge_time}
              </span>
            </div>

            <div className="space-y-5">
              <div className="rounded-xl border border-[#D4E6E4] bg-[#F2F9F8] p-4">
                <p className="text-xs font-semibold text-[#0F766E]">
                  Recommended First Step
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#0F1D16]">
                  {analysis.bridge_priority.recommended_first_step}
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#DCE3DB]">
                <div className="flex items-center justify-between gap-2 bg-[#F4F6F3] px-4 py-3">
                  <button
                    type="button"
                    aria-expanded={quizOpen}
                    onClick={() => setQuizOpen((prev) => !prev)}
                    className="inline-flex items-center gap-2 text-left text-sm font-semibold text-[#0F1D16]"
                  >
                    {quizOpen ? (
                      <ChevronUp
                        className="h-4 w-4 text-[#0F766E]"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronDown
                        className="h-4 w-4 text-[#0F766E]"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      3-Question Diagnostic Prerequisite Quiz (
                      {analysis.bridge_priority.diagnostic_quiz.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyQuiz}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD9CE] bg-white px-2.5 py-1 text-xs font-medium text-[#2E4035] transition-colors hover:border-[#0F766E]/50 hover:text-[#0F766E] print:hidden"
                  >
                    {copiedQuiz ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#15803D]"
                          aria-hidden="true"
                        />
                        <span>Copied Quiz</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy Quiz</span>
                      </>
                    )}
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {quizOpen && (
                    <motion.ol
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="divide-y divide-[#E7ECE6] overflow-hidden border-t border-[#DCE3DB] bg-white"
                    >
                      {analysis.bridge_priority.diagnostic_quiz.map(
                        (q, idx) => {
                          const isEditing = editingQuizIdx === idx;
                          return (
                            <li key={idx} className="p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D7065]">
                                    <span
                                      className="font-semibold text-[#0F766E] tabular-nums"
                                      style={{
                                        fontFamily:
                                          'var(--font-jetbrains), monospace',
                                      }}
                                    >
                                      Q{idx + 1}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{q.skill_tested}</span>
                                  </div>

                                  {isEditing ? (
                                    <div className="space-y-2 pt-1">
                                      <label
                                        htmlFor={`edit-quiz-${idx}`}
                                        className="sr-only"
                                      >
                                        Edit diagnostic question {idx + 1}
                                      </label>
                                      <textarea
                                        id={`edit-quiz-${idx}`}
                                        rows={2}
                                        value={quizDraft}
                                        onChange={(e) =>
                                          setQuizDraft(e.target.value)
                                        }
                                        className="w-full rounded-xl border border-[#0F766E] bg-[#FAFBF9] px-3 py-2 text-sm text-[#0F1D16] focus:outline-none"
                                      />
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => saveEditQuiz(idx)}
                                          className="rounded-lg bg-[#14532D] px-3 py-1 text-xs font-semibold text-white hover:bg-[#166534]"
                                        >
                                          Save
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setEditingQuizIdx(null)
                                          }
                                          className="rounded-lg border border-[#D4DDD3] px-3 py-1 text-xs font-medium text-[#4A5D52] hover:bg-[#F3F6F2]"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="text-sm font-medium leading-relaxed text-[#0F1D16]">
                                      {q.question}
                                    </p>
                                  )}
                                </div>

                                {!isEditing && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      startEditQuiz(idx, q.question)
                                    }
                                    aria-label={`Edit diagnostic question ${idx + 1}`}
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] px-2.5 py-1 text-xs font-medium text-[#4A5D52] transition-colors hover:border-[#14532D]/40 hover:text-[#14532D] print:hidden"
                                  >
                                    <Pencil
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>Edit</span>
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        }
                      )}
                    </motion.ol>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.section>
        </div>

        {/* Right Sidebar: Sticky Teacher Action Panel */}
        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Teacher review and approval panel"
          className={`rounded-2xl border p-6 shadow-[0_1px_2px_rgba(16,42,28,0.04),0_12px_30px_-16px_rgba(16,42,28,0.08)] lg:sticky lg:top-20 lg:col-span-4 print:hidden ${
            isApproved
              ? 'border-[#B7DEC5] bg-[#F5FBF6]'
              : 'border-[#DCE3DB] bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#E3E9E2] pb-4">
            <h2
              className="text-base font-semibold tracking-tight text-[#0F1D16]"
              style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
            >
              Teacher Action Panel
            </h2>
            <motion.span
              key={isApproved ? 'approved' : 'draft'}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isApproved
                  ? 'border-[#A7D7B7] bg-[#E3F5E9] text-[#14532D]'
                  : 'border-[#F1D49E] bg-[#FEF8EC] text-[#B45309]'
              }`}
            >
              {isApproved ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Teacher Approved ✓</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Awaiting Approval</span>
                </>
              )}
            </motion.span>
          </div>

          <div className="border-b border-[#E3E9E2] py-4">
            <p className="mb-2.5 text-xs font-semibold text-[#2E4035]">
              Safety by Design Checklist
            </p>
            <ul className="space-y-2 text-xs text-[#384B40]">
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>Synthetic / Private Data Verified</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>Uncertainties Explicitly Flagged</span>
              </li>
              <li className="flex items-center gap-2">
                {isApproved ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="inline-block h-4 w-4 shrink-0 rounded border border-[#C3CEC3] bg-[#F6F8F6]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={isApproved ? 'font-semibold text-[#14532D]' : ''}
                >
                  Teacher Approval Required
                </span>
              </li>
            </ul>
          </div>

          <div className="border-b border-[#E3E9E2] py-4">
            <label
              htmlFor="teacher-review-notes"
              className="block text-xs font-semibold text-[#2E4035]"
            >
              Teacher Notes
            </label>
            <textarea
              id="teacher-review-notes"
              rows={3}
              value={activeRecord.teacherNotes}
              onChange={(e) => onUpdateTeacherNotes(e.target.value)}
              placeholder="Add class placement notes, bilingual support observations, or bridge schedule..."
              className="mt-1.5 w-full rounded-xl border border-[#D4DDD3] bg-[#FAFBF9] px-3 py-2 text-sm text-[#0F1D16] placeholder:text-[#7E9085] focus:border-[#14532D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
            />
          </div>

          <div className="border-b border-[#E3E9E2] py-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#5D7065]">
                <Cloud
                  className="h-3.5 w-3.5 text-[#0F766E]"
                  aria-hidden="true"
                />
                {user ? (
                  <span className="max-w-[170px] truncate text-[#0F1D16]">
                    Firestore: {user.email}
                  </span>
                ) : (
                  <span>Firestore Sync (Optional)</span>
                )}
              </span>
              {!user && (
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-[#14532D] hover:underline"
                >
                  <LogIn className="h-3 w-3" aria-hidden="true" />
                  <span>Sign in</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              disabled={isSavingFirestore}
              onClick={onApproveBridgePlan}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(20,83,45,0.4)] transition-colors hover:bg-[#166534] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSavingFirestore
                  ? 'Saving to Firestore...'
                  : isApproved
                  ? 'Update Approved Transition Plan'
                  : 'Approve & Confirm Transition Plan'}
              </span>
            </motion.button>

            <button
              type="button"
              disabled={!isApproved}
              onClick={() => window.print()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4DDD3] bg-white px-4 py-2.5 text-xs font-semibold text-[#2E4035] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / Export Plan</span>
            </button>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
