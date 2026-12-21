'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  Upload,
  Maximize2,
  Trash2,
  FileText,
  Sparkles,
  AlertCircle,
  ArrowDown,
  ArrowUpDown,
  Eye,
  EyeOff,
  Plus,
  Minus,
  BookOpenCheck,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import {
  SYLLABUS_PRESETS,
  SAMPLE_STUDENT_IMAGE_PATH,
} from '@/lib/board-presets';
import type { TransferInputValidationErrors } from '@/lib/edupassport-schema';

interface TransferInputPacketProps {
  studentName: string;
  onStudentNameChange: (val: string) => void;
  gradeAndSubject: string;
  onGradeAndSubjectChange: (val: string) => void;
  sourceBoard: string;
  onSourceBoardChange: (val: string) => void;
  sourceSyllabus: string;
  onSourceSyllabusChange: (val: string) => void;
  destinationBoard: string;
  onDestinationBoardChange: (val: string) => void;
  destinationSyllabus: string;
  onDestinationSyllabusChange: (val: string) => void;
  evidenceText: string;
  onEvidenceTextChange: (val: string) => void;
  imagePreviewSrc: string | null;
  uploadedFileName: string | null;
  onUploadEvidenceFile: (dataUrl: string, fileName: string) => void;
  onClearImage: () => void;
  onInspectImage: () => void;
  onAnalyze: () => void;
  onPreviewSampleReport: () => void;
  isAnalyzing: boolean;
  apiError: string | null;
  validationErrors: TransferInputValidationErrors;
}

const GRADE_SUBJECT_OPTIONS = [
  'Class 7 Mathematics',
  'Class 6 Mathematics',
  'Class 8 Mathematics',
  'Class 7 Science',
  'Class 8 Science',
];

function countLines(text: string): number {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean).length;
}

export default function TransferInputPacket({
  studentName,
  onStudentNameChange,
  gradeAndSubject,
  onGradeAndSubjectChange,
  sourceBoard,
  onSourceBoardChange,
  sourceSyllabus,
  onSourceSyllabusChange,
  destinationBoard,
  onDestinationBoardChange,
  destinationSyllabus,
  onDestinationSyllabusChange,
  evidenceText,
  onEvidenceTextChange,
  imagePreviewSrc,
  uploadedFileName,
  onUploadEvidenceFile,
  onClearImage,
  onInspectImage,
  onAnalyze,
  onPreviewSampleReport,
  isAnalyzing,
  apiError,
  validationErrors,
}: TransferInputPacketProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const sourceFileRef = useRef<HTMLInputElement | null>(null);
  const destFileRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [sourceExpanded, setSourceExpanded] = useState(false);
  const [destExpanded, setDestExpanded] = useState(false);
  const [remarksOpen, setRemarksOpen] = useState(false);
  const [swapCount, setSwapCount] = useState(0);

  const handleEvidenceFile = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    const allowed = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'application/pdf',
    ];
    if (!allowed.includes(file.type)) {
      setUploadError('Please upload a PNG, JPG, WEBP image, or PDF file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setUploadError('File size must be under 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadEvidenceFile(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSyllabusFile = (
    file: File | undefined,
    setter: (val: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setter(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleSelectBoard = (
    target: 'source' | 'destination',
    boardName: string
  ) => {
    if (target === 'source') {
      onSourceBoardChange(boardName);
      const match = SYLLABUS_PRESETS.find((p) => p.boardName === boardName);
      if (match) onSourceSyllabusChange(match.syllabusText);
    } else {
      onDestinationBoardChange(boardName);
      const match = SYLLABUS_PRESETS.find((p) => p.boardName === boardName);
      if (match) onDestinationSyllabusChange(match.syllabusText);
    }
  };

  const handleSwapBoards = () => {
    const prevSourceBoard = sourceBoard;
    const prevSourceSyllabus = sourceSyllabus;
    onSourceBoardChange(destinationBoard);
    onSourceSyllabusChange(destinationSyllabus);
    onDestinationBoardChange(prevSourceBoard);
    onDestinationSyllabusChange(prevSourceSyllabus);
    setSwapCount((c) => c + 1);
  };

  const isPdfPreview = Boolean(
    imagePreviewSrc && imagePreviewSrc.startsWith('data:application/pdf')
  );

  // Live packet readiness checks
  const hasBoards =
    sourceBoard.trim().length > 0 && destinationBoard.trim().length > 0;
  const hasSyllabi =
    sourceSyllabus.trim().length > 0 && destinationSyllabus.trim().length > 0;
  const hasEvidence =
    Boolean(imagePreviewSrc) || evidenceText.trim().length > 0;
  const readyCount = [hasBoards, hasSyllabi, hasEvidence].filter(Boolean).length;
  const readinessPct = Math.round((readyCount / 3) * 100);

  return (
    <div className="space-y-5">
      <AnimatePresence>
        {apiError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-900"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-rose-950">
                Unable to analyze transfer packet
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-rose-700">
                {apiError}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Packet Readiness Strip */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-3 rounded-2xl border border-[#DCE3DB] bg-white px-5 py-3.5 shadow-[0_1px_2px_rgba(16,42,28,0.03)] sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#14532D]">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            <span>Packet Readiness</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              hasBoards ? 'text-[#15803D]' : 'text-[#66796E]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Boards selected</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              hasSyllabi ? 'text-[#15803D]' : 'text-[#66796E]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Syllabi loaded</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              hasEvidence ? 'text-[#15803D]' : 'text-[#66796E]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Evidence attached</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#E6ECE5]">
            <motion.div
              initial={false}
              animate={{ width: `${readinessPct}%` }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-[#15803D]"
            />
          </div>
          <span className="text-xs font-semibold text-[#14532D] tabular-nums">
            {readinessPct}%
          </span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Card: Transfer Context */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Transfer context form"
          className="flex flex-col justify-between rounded-2xl border border-[#DCE3DB] bg-white p-6 shadow-[0_1px_2px_rgba(16,42,28,0.04),0_10px_28px_-16px_rgba(16,42,28,0.08)] lg:col-span-6"
        >
          <div className="space-y-5">
            <div>
              <h1
                className="text-lg font-semibold tracking-tight text-[#0F1D16]"
                style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
              >
                Transfer Context
              </h1>
              <p className="mt-0.5 text-sm text-[#4A5D52]">
                Set student profile and curriculum transfer route.
              </p>
            </div>

            {/* Student Name & Grade */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="student-name-input"
                  className="block text-xs font-semibold text-[#2E4035]"
                >
                  Student Name
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  value={studentName}
                  onChange={(e) => onStudentNameChange(e.target.value)}
                  placeholder="e.g., Aarav Kumar - Synthetic"
                  className="mt-1.5 w-full rounded-xl border border-[#D4DDD3] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#0F1D16] placeholder:text-[#7E9085] transition-colors focus:border-[#14532D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="grade-subject-select"
                  className="block text-xs font-semibold text-[#2E4035]"
                >
                  Grade &amp; Subject
                </label>
                <select
                  id="grade-subject-select"
                  value={gradeAndSubject}
                  onChange={(e) => onGradeAndSubjectChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D4DDD3] bg-[#FAFBF9] px-3.5 py-2 text-sm text-[#0F1D16] transition-colors focus:border-[#14532D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
                >
                  {GRADE_SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Visual Board Transfer Route Block */}
            <div className="rounded-xl border border-[#E0E7DF] bg-[#F3F6F2] p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-tight text-[#14532D]">
                  Board Transfer Route
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleSwapBoards}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D0DBD0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2E4035] transition-colors hover:border-[#14532D]/40 hover:text-[#14532D]"
                >
                  <motion.span
                    animate={{ rotate: swapCount * 180 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="inline-flex"
                  >
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </motion.span>
                  <span>Swap boards</span>
                </motion.button>
              </div>

              {/* Source Board */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="source-board-select"
                    className="text-xs font-medium text-[#4A5D52]"
                  >
                    From · Source Board
                    <span className="ml-1.5 text-[11px] text-[#6D8075] tabular-nums">
                      ({countLines(sourceSyllabus)} lines)
                    </span>
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => sourceFileRef.current?.click()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5D52] transition-colors hover:text-[#14532D]"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>Upload .txt</span>
                    </button>
                    <button
                      type="button"
                      aria-expanded={sourceExpanded}
                      onClick={() => setSourceExpanded((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5D52] transition-colors hover:text-[#14532D]"
                    >
                      {sourceExpanded ? (
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>
                        {sourceExpanded ? 'Hide Syllabus' : 'Preview Syllabus'}
                      </span>
                    </button>
                    <input
                      ref={sourceFileRef}
                      type="file"
                      accept=".txt,.md"
                      className="hidden"
                      onChange={(e) => {
                        handleSyllabusFile(
                          e.target.files?.[0],
                          onSourceSyllabusChange
                        );
                        setSourceExpanded(true);
                      }}
                    />
                  </div>
                </div>

                <select
                  id="source-board-select"
                  value={
                    SYLLABUS_PRESETS.some((p) => p.boardName === sourceBoard)
                      ? sourceBoard
                      : '__custom__'
                  }
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      onSourceBoardChange('');
                      setSourceExpanded(true);
                    } else {
                      handleSelectBoard('source', e.target.value);
                    }
                  }}
                  className="w-full rounded-xl border border-[#D4DDD3] bg-white px-3.5 py-2 text-sm font-medium text-[#0F1D16] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
                >
                  {SYLLABUS_PRESETS.map((p) => (
                    <option key={p.id} value={p.boardName}>
                      {p.boardName}
                    </option>
                  ))}
                  <option value="__custom__">Custom / Other Board...</option>
                </select>

                {!SYLLABUS_PRESETS.some((p) => p.boardName === sourceBoard) && (
                  <input
                    type="text"
                    aria-label="Custom source board name"
                    value={sourceBoard}
                    onChange={(e) => onSourceBoardChange(e.target.value)}
                    placeholder="Enter source board name (e.g., UP Board Class 7 Math)"
                    className="w-full rounded-xl border border-[#D4DDD3] bg-white px-3.5 py-2 text-sm text-[#0F1D16] placeholder:text-[#7E9085] focus:border-[#14532D] focus:outline-none"
                  />
                )}
                {validationErrors.sourceBoard && (
                  <p className="text-xs font-medium text-rose-600">
                    {validationErrors.sourceBoard}
                  </p>
                )}

                <AnimatePresence initial={false}>
                  {sourceExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <textarea
                        aria-label="Source board syllabus outline"
                        rows={5}
                        value={sourceSyllabus}
                        onChange={(e) => onSourceSyllabusChange(e.target.value)}
                        placeholder="Paste source board chapters and term notes..."
                        className="mt-1 w-full rounded-xl border border-[#D4DDD3] bg-white px-3 py-2 text-xs leading-relaxed text-[#223328] placeholder:text-[#7E9085] focus:border-[#14532D] focus:outline-none"
                        style={{
                          fontFamily: 'var(--font-jetbrains), monospace',
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                {validationErrors.sourceSyllabus && (
                  <p className="text-xs font-medium text-rose-600">
                    {validationErrors.sourceSyllabus}
                  </p>
                )}
              </div>

              {/* Downward Route Connector */}
              <div className="my-3 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#D6DFD5]" />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleSwapBoards}
                  aria-label="Swap source and destination boards"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#BFD4C1] bg-white text-[#15803D] shadow-2xs transition-colors hover:bg-[#EAF4EB]"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>
                <div className="h-px flex-1 bg-[#D6DFD5]" />
              </div>

              {/* Destination Board */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="destination-board-select"
                    className="text-xs font-medium text-[#4A5D52]"
                  >
                    To · Destination Board
                    <span className="ml-1.5 text-[11px] text-[#6D8075] tabular-nums">
                      ({countLines(destinationSyllabus)} lines)
                    </span>
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => destFileRef.current?.click()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5D52] transition-colors hover:text-[#14532D]"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      <span>Upload .txt</span>
                    </button>
                    <button
                      type="button"
                      aria-expanded={destExpanded}
                      onClick={() => setDestExpanded((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5D52] transition-colors hover:text-[#14532D]"
                    >
                      {destExpanded ? (
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>
                        {destExpanded ? 'Hide Syllabus' : 'Preview Syllabus'}
                      </span>
                    </button>
                    <input
                      ref={destFileRef}
                      type="file"
                      accept=".txt,.md"
                      className="hidden"
                      onChange={(e) => {
                        handleSyllabusFile(
                          e.target.files?.[0],
                          onDestinationSyllabusChange
                        );
                        setDestExpanded(true);
                      }}
                    />
                  </div>
                </div>

                <select
                  id="destination-board-select"
                  value={
                    SYLLABUS_PRESETS.some(
                      (p) => p.boardName === destinationBoard
                    )
                      ? destinationBoard
                      : '__custom__'
                  }
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      onDestinationBoardChange('');
                      setDestExpanded(true);
                    } else {
                      handleSelectBoard('destination', e.target.value);
                    }
                  }}
                  className="w-full rounded-xl border border-[#D4DDD3] bg-white px-3.5 py-2 text-sm font-medium text-[#0F1D16] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
                >
                  {SYLLABUS_PRESETS.map((p) => (
                    <option key={p.id} value={p.boardName}>
                      {p.boardName}
                    </option>
                  ))}
                  <option value="__custom__">Custom / Other Board...</option>
                </select>

                {!SYLLABUS_PRESETS.some(
                  (p) => p.boardName === destinationBoard
                ) && (
                  <input
                    type="text"
                    aria-label="Custom destination board name"
                    value={destinationBoard}
                    onChange={(e) => onDestinationBoardChange(e.target.value)}
                    placeholder="Enter destination board name"
                    className="w-full rounded-xl border border-[#D4DDD3] bg-white px-3.5 py-2 text-sm text-[#0F1D16] placeholder:text-[#7E9085] focus:border-[#14532D] focus:outline-none"
                  />
                )}
                {validationErrors.destinationBoard && (
                  <p className="text-xs font-medium text-rose-600">
                    {validationErrors.destinationBoard}
                  </p>
                )}

                <AnimatePresence initial={false}>
                  {destExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <textarea
                        aria-label="Destination board syllabus outline"
                        rows={5}
                        value={destinationSyllabus}
                        onChange={(e) =>
                          onDestinationSyllabusChange(e.target.value)
                        }
                        placeholder="Paste destination board chapters and prerequisite topics..."
                        className="mt-1 w-full rounded-xl border border-[#D4DDD3] bg-white px-3 py-2 text-xs leading-relaxed text-[#223328] placeholder:text-[#7E9085] focus:border-[#14532D] focus:outline-none"
                        style={{
                          fontFamily: 'var(--font-jetbrains), monospace',
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                {validationErrors.destinationSyllabus && (
                  <p className="text-xs font-medium text-rose-600">
                    {validationErrors.destinationSyllabus}
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Right Card: Student Evidence */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.11, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Student evidence uploader"
          className="flex flex-col justify-between rounded-2xl border border-[#DCE3DB] bg-white p-6 shadow-[0_1px_2px_rgba(16,42,28,0.04),0_10px_28px_-16px_rgba(16,42,28,0.08)] lg:col-span-6"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  className="text-lg font-semibold tracking-tight text-[#0F1D16]"
                  style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                >
                  Student Evidence
                </h2>
                <p className="mt-0.5 text-sm text-[#4A5D52]">
                  Upload report card, marksheet, or handwritten math notebook.
                </p>
              </div>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] px-3 py-1.5 text-xs font-semibold text-[#1E3126] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC]"
              >
                <Upload
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>{imagePreviewSrc ? 'Replace' : 'Browse'}</span>
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                className="hidden"
                onChange={(e) => handleEvidenceFile(e.target.files?.[0])}
              />
            </div>

            {/* Compact Horizontal Preview Card or Dropzone */}
            <motion.div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleEvidenceFile(e.dataTransfer.files?.[0]);
              }}
              animate={{ scale: isDragging ? 1.01 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className={`rounded-xl border transition-colors ${
                isDragging
                  ? 'border-[#14532D] bg-[#EAF4EC]'
                  : 'border-[#E0E7DF] bg-[#F3F6F2]'
              }`}
            >
              {imagePreviewSrc ? (
                <div className="flex items-center gap-4 p-3.5">
                  <button
                    type="button"
                    onClick={!isPdfPreview ? onInspectImage : undefined}
                    aria-label="Inspect uploaded student evidence thumbnail"
                    className={`group relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-[#CBD5CA] bg-white shadow-2xs transition-transform ${
                      !isPdfPreview
                        ? 'cursor-zoom-in hover:scale-[1.03]'
                        : 'cursor-default'
                    }`}
                  >
                    {isPdfPreview ? (
                      <div className="flex h-full w-full items-center justify-center bg-[#E9F5EE] text-[#15803D]">
                        <FileText className="h-7 w-7" aria-hidden="true" />
                      </div>
                    ) : imagePreviewSrc.startsWith('data:') ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imagePreviewSrc}
                        alt="Uploaded student report card and notebook thumbnail"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <Image
                        src={imagePreviewSrc}
                        alt="Aarav Kumar report card and classwork notebook thumbnail"
                        width={160}
                        height={200}
                        priority
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <p className="truncate text-sm font-semibold text-[#0F1D16]">
                        {uploadedFileName ||
                          (imagePreviewSrc === SAMPLE_STUDENT_IMAGE_PATH
                            ? 'synthetic_student_evidence_43530535.png'
                            : 'Uploaded Evidence Document')}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4A5D52]">
                        {isPdfPreview
                          ? 'PDF document attached for analysis'
                          : 'Report card & math notebook sample ready'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!isPdfPreview && (
                        <button
                          type="button"
                          onClick={onInspectImage}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#CED9CE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1E3126] transition-colors hover:border-[#14532D]/40 hover:text-[#14532D]"
                        >
                          <Maximize2
                            className="h-3.5 w-3.5 text-[#15803D]"
                            aria-hidden="true"
                          />
                          <span>Inspect Full Image</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onClearImage}
                        aria-label="Remove attached student evidence"
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[#5D7065] transition-colors hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#BDC9BC] px-6 py-8 text-center transition-colors hover:border-[#14532D] hover:bg-[#EAF4EC]/60"
                >
                  <Upload
                    className="mb-2 h-5 w-5 text-[#15803D]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-[#0F1D16]">
                    Drop Report Card or Notebook Photo Here
                  </span>
                  <span className="mt-0.5 text-xs text-[#4A5D52]">
                    PNG, JPG, WEBP, or PDF up to 8 MB
                  </span>
                </button>
              )}
            </motion.div>

            {uploadError && (
              <p className="text-xs font-medium text-rose-600">{uploadError}</p>
            )}

            {/* Quiet evidence guidance hints */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#5D7065]">
              <span>Accepted: Report cards · Notebook pages · Teacher remarks</span>
              <span className="text-[#CBD5CA]" aria-hidden="true">
                ·
              </span>
              <span>Max 8 MB</span>
            </div>

            {/* Collapsible Optional Teacher Remarks */}
            <div>
              <button
                type="button"
                aria-expanded={remarksOpen}
                onClick={() => setRemarksOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5D52] transition-colors hover:text-[#14532D]"
              >
                {remarksOpen ? (
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {remarksOpen
                    ? 'Hide optional teacher remarks'
                    : 'Add optional teacher remarks'}
                </span>
                {!remarksOpen && evidenceText.trim().length > 0 && (
                  <span className="text-[11px] font-medium text-[#15803D]">
                    (notes attached)
                  </span>
                )}
              </button>

              <AnimatePresence initial={false}>
                {remarksOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <label htmlFor="evidence-notes-textarea" className="sr-only">
                      Additional Teacher Remarks or Transcript Text
                    </label>
                    <textarea
                      id="evidence-notes-textarea"
                      rows={3}
                      value={evidenceText}
                      onChange={(e) => onEvidenceTextChange(e.target.value)}
                      placeholder="Paste transfer remarks, attendance notes, or verbal math observations..."
                      className="mt-2 w-full rounded-xl border border-[#D4DDD3] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#0F1D16] placeholder:text-[#7E9085] focus:border-[#14532D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]/15"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {validationErrors.evidence && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  {validationErrors.evidence}
                </p>
              )}
            </div>
          </div>

          {/* Primary Forest Green CTA Above the Fold */}
          <div className="mt-5 space-y-2.5 border-t border-[#E6ECE5] pt-4">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(20,83,45,0.45)] transition-colors hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2"
            >
              <Sparkles className="h-4 w-4 text-[#BBF7D0]" aria-hidden="true" />
              <span>Generate Transition Plan with Gemini</span>
            </motion.button>

            <button
              type="button"
              onClick={onPreviewSampleReport}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D4DDD3] bg-[#FAFBF9] px-4 py-2 text-xs font-semibold text-[#2E4035] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC] hover:text-[#14532D]"
            >
              <BookOpenCheck
                className="h-3.5 w-3.5 text-[#15803D]"
                aria-hidden="true"
              />
              <span>Preview Instant Sample Review (Aarav Kumar Demo)</span>
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
