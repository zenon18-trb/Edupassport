'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Loader2,
  BookOpen,
  GitCompareArrows,
  ShieldCheck,
} from 'lucide-react';

interface AnalyzingStageProps {
  sourceBoard: string;
  destinationBoard: string;
}

export default function AnalyzingStage({
  sourceBoard,
  destinationBoard,
}: AnalyzingStageProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStageIndex(1), 1100);
    const t2 = setTimeout(() => setStageIndex(2), 2300);
    const tick = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearInterval(tick);
    };
  }, []);

  const stages = [
    {
      label: 'Reading report card & notebook evidence...',
      detail: 'Locating exact marks, worked problems, and margin notes',
    },
    {
      label: `Cross-mapping ${sourceBoard || 'Source Board'} to ${destinationBoard || 'Destination Board'} prerequisites...`,
      detail: 'Aligning chapters against upcoming classroom units',
    },
    {
      label: 'Flagging uncertainties for teacher review...',
      detail: 'Preparing a 3-question diagnostic bridge check',
    },
  ];

  const progressPct = stageIndex === 0 ? 32 : stageIndex === 1 ? 66 : 92;

  return (
    <section
      aria-label="Analyzing student evidence and syllabi"
      className="mx-auto max-w-4xl space-y-6 py-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[#DCE3DB] bg-white p-6 shadow-[0_1px_2px_rgba(16,42,28,0.04),0_12px_32px_-16px_rgba(16,42,28,0.08)] sm:p-8"
      >
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[#E6ECE5] pb-5">
          <div>
            <h2
              className="text-xl font-semibold tracking-tight text-[#0F1D16]"
              style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
            >
              Mapping Curriculum Competencies
            </h2>
            <p className="mt-1 text-sm text-[#4A5D52]">
              Extracting verbatim proof quotes and isolating unverified
              prerequisites with Gemini.
            </p>
          </div>
          <span
            className="rounded-lg border border-[#D4DDD3] bg-[#F3F6F2] px-2.5 py-1 text-xs font-medium text-[#14532D] tabular-nums"
            style={{ fontFamily: 'var(--font-jetbrains), monospace' }}
          >
            {elapsedSec}s elapsed
          </span>
        </div>

        {/* Visual pipeline indicator */}
        <div className="mb-6 grid grid-cols-3 items-center gap-2 rounded-xl border border-[#E0E7DF] bg-[#F6F7F4] p-4">
          {[
            { icon: BookOpen, label: 'Evidence', active: stageIndex >= 0 },
            {
              icon: GitCompareArrows,
              label: 'Cross-Map',
              active: stageIndex >= 1,
            },
            { icon: ShieldCheck, label: 'Safety Flag', active: stageIndex >= 2 },
          ].map((node, i) => {
            const Icon = node.icon;
            return (
              <div
                key={node.label}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <motion.span
                  animate={{
                    scale: stageIndex === i ? 1.08 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                    node.active
                      ? 'bg-[#14532D] text-white shadow-[0_6px_16px_-6px_rgba(20,83,45,0.4)]'
                      : 'border border-[#D4DDD3] bg-white text-[#7A8C81]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </motion.span>
                <span
                  className={`text-xs font-semibold ${
                    node.active ? 'text-[#0F1D16]' : 'text-[#66796E]'
                  }`}
                >
                  {node.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Animated progress rail */}
        <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[#E6ECE5]">
          <motion.div
            initial={{ width: '10%' }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-[#15803D]"
          />
        </div>

        <ol className="space-y-3">
          {stages.map((stage, idx) => {
            const done = idx < stageIndex;
            const current = idx === stageIndex;
            return (
              <motion.li
                key={stage.label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.08 }}
                className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm transition-colors ${
                  current
                    ? 'border-[#B7DEC5] bg-[#EBF7F0] text-[#0F1D16]'
                    : done
                    ? 'border-[#D5E6D9] bg-[#F5FAF6] text-[#14532D]'
                    : 'border-[#E6ECE5] bg-[#FAFBF9] text-[#66796E]'
                }`}
              >
                {done ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                ) : current ? (
                  <Loader2
                    className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-[#14532D]"
                    aria-hidden="true"
                  />
                ) : (
                  <span
                    className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-[#CBD5CA] bg-white"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className={current ? 'font-semibold' : 'font-medium'}>
                    {stage.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5D7065]">
                    {stage.detail}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </motion.div>

      {/* Sage Shimmer Skeleton Preview */}
      <div className="space-y-4 rounded-2xl border border-[#DCE3DB] bg-white p-6">
        <div className="skeleton-sage h-5 w-1/3 rounded-lg" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="skeleton-sage h-28 rounded-xl" />
          <div className="skeleton-sage h-28 rounded-xl" />
          <div className="skeleton-sage h-28 rounded-xl" />
        </div>
      </div>
    </section>
  );
}
