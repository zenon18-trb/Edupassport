'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';

interface StepProgressBarProps {
  activeStep: 1 | 2 | 3;
  canViewStep3: boolean;
  onSelectStep: (step: 1 | 3) => void;
}

const STEPS = [
  { id: 1 as const, label: 'Collect Evidence', shortLabel: 'Collect' },
  { id: 2 as const, label: 'Map Competencies', shortLabel: 'Map' },
  { id: 3 as const, label: 'Teacher Review & Bridge', shortLabel: 'Review' },
];

export default function StepProgressBar({
  activeStep,
  canViewStep3,
  onSelectStep,
}: StepProgressBarProps) {
  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-6 pb-1 sm:px-6 lg:px-8 print:hidden">
      <nav
        aria-label="Workflow progress"
        className="mx-auto flex max-w-2xl items-center justify-between"
      >
        {STEPS.map((step, index) => {
          const isActive = activeStep === step.id;
          const isCompleted = activeStep > step.id;
          const isClickable =
            step.id === 1 ||
            (step.id === 3 && canViewStep3 && activeStep !== 2);
          const lineCompleted = activeStep > step.id;

          return (
            <React.Fragment key={step.id}>
              <motion.button
                type="button"
                disabled={!isClickable}
                whileTap={isClickable ? { scale: 0.96 } : undefined}
                onClick={() => {
                  if (step.id === 1 || step.id === 3) {
                    onSelectStep(step.id);
                  }
                }}
                aria-current={isActive ? 'step' : undefined}
                className={`group inline-flex items-center gap-2 rounded-lg px-1 py-1 text-left transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] sm:px-1.5 ${
                  isClickable ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all tabular-nums ${
                    isActive
                      ? 'bg-[#14532D] text-white shadow-[0_0_0_4px_rgba(20,83,45,0.14)]'
                      : isCompleted
                      ? 'bg-[#15803D] text-white'
                      : 'border border-[#C9D3C8] bg-white text-[#5D7065]'
                  }`}
                >
                  {isCompleted ? (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    step.id
                  )}
                </span>
                <span
                  className={`whitespace-nowrap text-xs font-medium sm:text-sm ${
                    isActive
                      ? 'font-semibold text-[#0F1D16]'
                      : isCompleted
                      ? 'text-[#14532D]'
                      : 'text-[#66796E]'
                  }`}
                >
                  <span className="hidden sm:inline">{step.label}</span>
                  <span className="sm:hidden">{step.shortLabel}</span>
                </span>
              </motion.button>

              {index < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className="mx-2 h-[2px] flex-1 overflow-hidden rounded-full bg-[#DCE3DB] sm:mx-4"
                >
                  <motion.div
                    initial={false}
                    animate={{ width: lineCompleted ? '100%' : '0%' }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full bg-[#15803D]"
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}
