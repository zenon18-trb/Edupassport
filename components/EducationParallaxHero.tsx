'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  FileSearch,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

interface EducationParallaxHeroProps {
  onStartAudit: () => void;
  onPreviewSampleReport: () => void;
}

const SUPPORTED_BOARDS = [
  'Bihar State Board (SCERT)',
  'CBSE (NCERT)',
  'Maharashtra (MSBSHSE)',
  'ICSE (CISCE)',
  'Custom State Syllabi',
];

export function EducationParallaxHero({
  onStartAudit,
  onPreviewSampleReport,
}: EducationParallaxHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.14]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const floatCardAY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const floatCardBY = useTransform(scrollYProgress, [0, 1], [0, 34]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.35]);

  return (
    <section
      ref={heroRef}
      aria-label="EduPassport overview"
      className="relative isolate w-full overflow-hidden border-b border-[#DCE3DB] bg-[#F6F7F4] print:hidden"
    >
      {/* Subtle botanical paper grid accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 opacity-[0.4]"
        style={{
          backgroundImage:
            'radial-gradient(#B9C8B9 0.75px, transparent 0.75px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <motion.div
            data-parallax-layer="hero-fg"
            style={
              prefersReducedMotion
                ? undefined
                : { y: copyY, opacity: copyOpacity }
            }
            className="lg:col-span-6 will-change-transform"
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#15803D]"
            >
              <span className="whitespace-nowrap">Education Without Borders</span>
              <span
                className="hidden text-[#9FB0A1] sm:inline"
                aria-hidden="true"
              >
                ·
              </span>
              <span className="whitespace-nowrap">Teacher-in-the-Loop</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-4 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#0F1D16] sm:text-5xl lg:text-[54px]"
              style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
            >
              Bridge every student across school boards without guesswork.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#4A5D52] sm:text-[17px]"
            >
              Compare outgoing and incoming syllabi against real student work to
              surface verified mastery, quarantine missing prerequisites safely,
              and approve a focused diagnostic bridge in minutes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.22,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={onStartAudit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(20,83,45,0.45)] transition-colors hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F7F4]"
              >
                <span>Start Transfer Audit</span>
                <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={onPreviewSampleReport}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C7D3C7] bg-white px-5 py-3 text-sm font-semibold text-[#1E3126] shadow-[0_1px_2px_rgba(16,42,28,0.04)] transition-colors hover:border-[#14532D]/40 hover:bg-[#EDF3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F7F4]"
              >
                <FileSearch
                  className="h-4 w-4 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>Preview Sample Review</span>
              </motion.button>
            </motion.div>

            {/* Quiet inline key facts — unboxed editorial row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.34 }}
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#DCE3DB] pt-5 text-xs font-medium text-[#4A5D52]"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>Verbatim proof quotes</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#0F766E]"
                  aria-hidden="true"
                />
                <span>No guessing on gaps</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Compass
                  className="h-3.5 w-3.5 text-[#B45309]"
                  aria-hidden="true"
                />
                <span>3-question diagnostic bridge</span>
              </span>
            </motion.div>
          </motion.div>

          {/* Right sunlit parallax classroom photo + floating evidence callouts */}
          <div className="relative lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl border border-[#D4DDD3] bg-[#E8EDE7] shadow-[0_20px_50px_-24px_rgba(16,42,28,0.28)]"
            >
              <motion.div
                data-parallax-layer="hero-bg"
                style={
                  prefersReducedMotion
                    ? { scale: 1.03 }
                    : { y: bgY, scale: bgScale }
                }
                className="absolute inset-0 will-change-transform"
              >
                {!imageError && (
                  <Image
                    src="/assets/images/hero_light_classroom_1797840025142.jpg"
                    alt="Indian middle-school teacher guiding two students over open mathematics notebooks and a globe near a sunlit window with greenery"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="object-cover object-center"
                  />
                )}
              </motion.div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1D16]/35 via-transparent to-transparent"
              />
            </motion.div>

            {/* Parallax floating card A: Verified quote preview */}
            <motion.div
              data-parallax-layer="hero-card-a"
              initial={{ opacity: 0, x: -16, y: 12 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={prefersReducedMotion ? undefined : { y: floatCardAY }}
              className="absolute -bottom-5 left-3 hidden max-w-[260px] rounded-2xl border border-[#CFE0D2] bg-white/95 p-3.5 shadow-[0_14px_30px_-14px_rgba(16,42,28,0.22)] backdrop-blur-md sm:block lg:-left-6 will-change-transform"
            >
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Evidence Verified · High</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#0F1D16]">
                Equivalent Fractions
              </p>
              <p className="mt-0.5 text-[11px] text-[#4A5D52]">
                &ldquo;2/3 = 4/6 = 6/9 = 8/12 solved accurately&rdquo;
              </p>
            </motion.div>

            {/* Parallax floating card B: Safety uncertainty flag */}
            <motion.div
              data-parallax-layer="hero-card-b"
              initial={{ opacity: 0, x: 16, y: -10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.36,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={prefersReducedMotion ? undefined : { y: floatCardBY }}
              className="absolute -top-4 right-3 hidden max-w-[235px] rounded-2xl border border-[#EED7A9] bg-white/95 p-3 shadow-[0_14px_30px_-14px_rgba(16,42,28,0.18)] backdrop-blur-md sm:block lg:-right-4 will-change-transform"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B45309]">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flagged for Teacher</span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#0F1D16]">
                Fraction division pending proof
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Supported boards strip */}
      <div className="border-t border-[#E2E8E1] bg-[#EFF3EE]/70">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-3 text-xs text-[#4A5D52] sm:px-6 lg:px-8">
          <span className="font-semibold uppercase tracking-[0.14em] text-[#14532D]">
            Curriculum Routes
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
            {SUPPORTED_BOARDS.map((board) => (
              <span
                key={board}
                className="font-medium text-[#4A5D52] transition-colors hover:text-[#14532D]"
              >
                {board}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

interface CurriculumBridgeShowcaseProps {
  onStartAudit: () => void;
  onLoadSampleStudent: () => void;
}

const WORKFLOW_HIGHLIGHTS = [
  {
    num: '01',
    title: 'Collect Transfer Evidence',
    description:
      'Pair outgoing and incoming board syllabi with a report card, notebook photo, or teacher remark so every finding stays anchored to student work.',
  },
  {
    num: '02',
    title: 'Map Cross-Board Prerequisites',
    description:
      'Separate clearly mastered concepts from ambiguous or untaught chapters instead of guessing student readiness.',
  },
  {
    num: '03',
    title: 'Approve Diagnostic Bridge',
    description:
      'Toggle gap flags, edit a concise 3-question diagnostic quiz, and approve a printable transition passport before classroom instruction.',
  },
];

const ALIGNMENT_PREVIEW = [
  {
    id: 'fractions',
    label: 'Fractions',
    bihar: 'Ch 2: Equivalent fractions & lowest form covered; division pending.',
    cbse: 'Ch 2: Fraction multiplication, reciprocal division & word problems.',
    verdict: 'Bridge Check Recommended',
    tone: 'amber' as const,
  },
  {
    id: 'integers',
    label: 'Integers',
    bihar: 'Ch 1: Number line, addition & subtraction of signs (18 / 20).',
    cbse: 'Ch 1: Properties of addition, subtraction & multiplication of integers.',
    verdict: 'Strong Foundation Found',
    tone: 'green' as const,
  },
  {
    id: 'decimals',
    label: 'Decimals',
    bihar: 'Ch 3: Place value & comparison taught; multiplication not started.',
    cbse: 'Ch 2: Multiplying & dividing decimal numbers in applied units.',
    verdict: 'Needs Verification',
    tone: 'amber' as const,
  },
  {
    id: 'equations',
    label: 'Equations',
    bihar: 'Term 2 topic — student transferred prior to classroom coverage.',
    cbse: 'Ch 4: Simple equations, balancing method & transposition.',
    verdict: 'Untaught Prerequisite',
    tone: 'teal' as const,
  },
];

const SAFETY_DO = [
  'Quotes exact notebook lines and report card scores as evidence',
  'Flags missing or ambiguous topics for manual teacher sign-off',
  'Generates a short 3-item check teachers can edit before printing',
];

const SAFETY_DONT = [
  'Never assumes mastery when a student leaves a problem blank',
  'Never replaces the teacher’s classroom judgment or placement decision',
  'Never requires uploading real student identifiers in demo mode',
];

export function CurriculumBridgeShowcase({
  onStartAudit,
  onLoadSampleStudent,
}: CurriculumBridgeShowcaseProps) {
  const bridgeRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imageError, setImageError] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState(ALIGNMENT_PREVIEW[0].id);

  const { scrollYProgress } = useScroll({
    target: bridgeRef,
    offset: ['start end', 'end start'],
  });

  const bridgeImageY = useTransform(scrollYProgress, [0, 1], ['-9%', '9%']);
  const bridgeCopyY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const activeTopic =
    ALIGNMENT_PREVIEW.find((t) => t.id === activeTopicId) ??
    ALIGNMENT_PREVIEW[0];

  return (
    <section
      ref={bridgeRef}
      aria-labelledby="how-bridging-works-heading"
      className="mt-14 border-t border-[#DCE3DB] bg-white print:hidden"
    >
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        {/* Part 1: 3-Step Process + Parallax Still Life */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            data-parallax-layer="bridge-copy"
            style={prefersReducedMotion ? undefined : { y: bridgeCopyY }}
            className="flex flex-col justify-between lg:col-span-6 will-change-transform"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#15803D]">
                Built For Transfer Classrooms
              </p>
              <h2
                id="how-bridging-works-heading"
                className="mt-3 text-balance text-2xl font-semibold tracking-[-0.02em] text-[#0F1D16] sm:text-3xl lg:text-[40px] lg:leading-[1.12]"
                style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
              >
                How curriculum bridging keeps teachers in control
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#4A5D52] sm:text-base">
                Students moving between state boards and national curricula
                should never lose weeks repeating mastered lessons or silently
                miss essential prerequisites.
              </p>

              <div className="mt-8 divide-y divide-[#E3E9E2] border-y border-[#E3E9E2]">
                {WORKFLOW_HIGHLIGHTS.map((item, idx) => (
                  <motion.div
                    key={item.num}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="grid grid-cols-[40px_1fr] gap-4 py-5"
                  >
                    <span
                      className="text-sm font-semibold text-[#15803D] tabular-nums"
                      style={{ fontFamily: 'var(--font-jetbrains), monospace' }}
                    >
                      {item.num}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#0F1D16]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#4A5D52]">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartAudit}
                className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-[#14532D] transition-colors hover:text-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
              >
                <span>Return to intake form</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <span className="text-[#CBD5CA]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={onLoadSampleStudent}
                className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-[#4A5D52] transition-colors hover:text-[#14532D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
              >
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>Reload Aarav Kumar sample</span>
              </button>
            </div>
          </motion.div>

          {/* Right sunlit parallax still-life frame */}
          <div className="relative min-h-[320px] overflow-hidden rounded-3xl border border-[#D4DDD3] bg-[#EAEFEA] shadow-[0_20px_50px_-24px_rgba(16,42,28,0.22)] sm:min-h-[400px] lg:col-span-6 lg:min-h-[460px]">
            <motion.div
              data-parallax-layer="bridge-img"
              style={
                prefersReducedMotion
                  ? { scale: 1.03 }
                  : { y: bridgeImageY, scale: 1.18 }
              }
              className="absolute inset-0 will-change-transform"
            >
              {!imageError && (
                <Image
                  src="/assets/images/bridge_light_notebooks_1797840028798.jpg"
                  alt="Two open mathematics notebooks beside eucalyptus sprigs, a brass compass, and a wooden ruler in sunlit morning light"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="object-cover object-center"
                />
              )}
            </motion.div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1D16]/75 via-[#0F1D16]/15 to-transparent"
            />
            <div className="relative flex h-full flex-col justify-end p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBF7D0]">
                Bihar SCERT → CBSE NCERT
              </p>
              <p className="mt-1.5 max-w-md text-sm font-medium text-white sm:text-base">
                Every verified claim links back to a student quote, while gaps
                wait for teacher confirmation.
              </p>
            </div>
          </div>
        </div>

        {/* Part 2: Interactive Cross-Board Alignment Explorer */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 rounded-3xl border border-[#DCE3DB] bg-[#F6F7F4] p-6 sm:p-8 lg:p-10"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#15803D]">
                Interactive Syllabus Sample
              </p>
              <h3
                className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#0F1D16]"
                style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
              >
                Explore Class 7 Math alignment
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Preview syllabus chapters"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#D4DDD3] bg-white p-1"
            >
              {ALIGNMENT_PREVIEW.map((topic) => {
                const isSelected = topic.id === activeTopicId;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTopicId(topic.id)}
                    className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'text-white'
                        : 'text-[#4A5D52] hover:text-[#0F1D16]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="alignment-tab-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#14532D]"
                      />
                    )}
                    <span className="relative z-10">{topic.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTopic.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3"
            >
              <div className="rounded-2xl border border-[#DCE3DB] bg-white p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5D7065]">
                  Source · Bihar SCERT
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0F1D16]">
                  {activeTopic.bihar}
                </p>
              </div>
              <div className="rounded-2xl border border-[#DCE3DB] bg-white p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                  Destination · CBSE NCERT
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#0F1D16]">
                  {activeTopic.cbse}
                </p>
              </div>
              <div
                className={`rounded-2xl border p-5 ${
                  activeTopic.tone === 'green'
                    ? 'border-[#B7DEC5] bg-[#EBF7F0]'
                    : activeTopic.tone === 'amber'
                    ? 'border-[#F1D49E] bg-[#FEF8EC]'
                    : 'border-[#B5DDD9] bg-[#EDF7F6]'
                }`}
              >
                <p
                  className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${
                    activeTopic.tone === 'green'
                      ? 'text-[#15803D]'
                      : activeTopic.tone === 'amber'
                      ? 'text-[#B45309]'
                      : 'text-[#0F766E]'
                  }`}
                >
                  EduPassport Status
                </p>
                <p className="mt-2 text-sm font-semibold text-[#0F1D16]">
                  {activeTopic.verdict}
                </p>
                <p className="mt-1 text-xs text-[#4A5D52]">
                  {activeTopic.tone === 'green'
                    ? 'Ready to skip re-teaching and advance.'
                    : 'Queued for quick teacher verification.'}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Part 3: Safety by Design Principles */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 grid grid-cols-1 gap-8 border-t border-[#DCE3DB] pt-14 md:grid-cols-2"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#15803D]">
              What EduPassport Does
            </p>
            <ul className="mt-4 space-y-3">
              {SAFETY_DO.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#26382E]"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E9F5EE] text-[#15803D]">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5D7065]">
              What EduPassport Refuses To Do
            </p>
            <ul className="mt-4 space-y-3">
              {SAFETY_DONT.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#4A5D52]"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F1F3F0] text-[#66796E]">
                    <X className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* Quiet Editorial Footer */}
        <footer className="mt-14 flex flex-col items-start justify-between gap-2 border-t border-[#E2E8E1] pt-6 text-xs text-[#66796E] sm:flex-row sm:items-center">
          <p className="font-semibold text-[#14532D]">
            EduPassport · Education without borders
          </p>
          <p>
            Synthetic Demo Mode · Built for teacher-led curriculum transitions
          </p>
        </footer>
      </div>
    </section>
  );
}
