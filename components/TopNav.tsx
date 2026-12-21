'use client';

import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { BookMarked, Sparkles, FolderKanban, ShieldCheck } from 'lucide-react';

interface TopNavProps {
  activeStep: 1 | 2 | 3;
  canViewStep3: boolean;
  onGoToStep: (step: 1 | 3) => void;
  onLoadSampleStudent: () => void;
  onOpenDrawer: () => void;
  savedCount: number;
}

export default function TopNav({
  activeStep,
  canViewStep3,
  onGoToStep,
  onLoadSampleStudent,
  onOpenDrawer,
  savedCount,
}: TopNavProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const navItems: Array<{
    id: 'collect' | 'review' | 'saved';
    label: string;
    shortLabel: string;
    active: boolean;
    disabled: boolean;
    onClick: () => void;
    icon?: React.ReactNode;
  }> = [
    {
      id: 'collect',
      label: 'Collect Evidence',
      shortLabel: 'Collect Evidence',
      active: activeStep === 1,
      disabled: false,
      onClick: () => onGoToStep(1),
    },
    {
      id: 'review',
      label: 'Teacher Review',
      shortLabel: 'Teacher Review',
      active: activeStep === 3,
      disabled: !canViewStep3,
      onClick: () => onGoToStep(3),
    },
    {
      id: 'saved',
      label: `Saved Profiles (${savedCount})`,
      shortLabel: `Saved (${savedCount})`,
      active: false,
      disabled: false,
      onClick: onOpenDrawer,
      icon: <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE3DB] bg-[#F6F7F4]/92 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 md:gap-8 lg:px-8">
        {/* Brand + inline safety note */}
        <div className="flex min-w-0 shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onGoToStep(1)}
            className="group inline-flex shrink-0 items-center gap-2.5 rounded-lg text-left text-lg font-semibold tracking-tight text-[#0F1D16] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F7F4]"
            style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-[#F6F7F4] shadow-[0_2px_8px_rgba(20,83,45,0.22)] transition-transform duration-200 group-hover:scale-105">
              <BookMarked className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>EduPassport</span>
          </button>

          <span className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap border-l border-[#D0D9CF] pl-3 text-[11px] font-medium text-[#4A5D52] xl:inline-flex">
            <ShieldCheck
              className="h-3.5 w-3.5 text-[#15803D]"
              aria-hidden="true"
            />
            <span>Synthetic Demo Mode · Teacher-in-the-Loop</span>
          </span>
        </div>

        {/* Desktop navigation links with animated sliding underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                item.active
                  ? 'text-[#14532D]'
                  : 'text-[#4A5D52] hover:text-[#0F1D16]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.active && (
                <motion.span
                  layoutId="nav-active-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-[#14532D]"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Primary quick-fill button */}
        <div className="shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onLoadSampleStudent}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C6D5C7] bg-white px-3 py-1.5 text-xs font-semibold text-[#14532D] shadow-[0_1px_2px_rgba(16,42,28,0.05)] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] sm:px-3.5 sm:py-2"
          >
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-[#15803D]"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">
              Load Sample Student (Aarav Kumar)
            </span>
            <span className="sm:hidden">Load Sample</span>
          </motion.button>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-between gap-2 border-t border-[#E3E8E2] bg-[#F6F7F4] px-4 py-1.5 md:hidden"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={item.disabled}
            onClick={item.onClick}
            aria-current={item.active ? 'page' : undefined}
            className={`inline-flex items-center gap-1 whitespace-nowrap border-b-2 py-1 text-xs font-medium disabled:opacity-40 ${
              item.active
                ? 'border-[#14532D] text-[#14532D]'
                : 'border-transparent text-[#4A5D52]'
            }`}
          >
            {item.icon}
            <span>{item.shortLabel}</span>
          </button>
        ))}
      </nav>

      {/* Subtle forest-green scroll reading progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="pointer-events-none h-[2px] w-full bg-[#14532D]/70"
      />
    </header>
  );
}
