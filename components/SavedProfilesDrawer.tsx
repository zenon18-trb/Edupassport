'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Search,
  Trash2,
  ArrowUpRight,
  Cloud,
  LogIn,
  LogOut,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { SavedPassportRecord } from '@/lib/edupassport-schema';
import { computePassportMetrics } from '@/lib/edupassport-schema';

interface SavedProfilesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  records: SavedPassportRecord[];
  user: User | null;
  isSyncingFirestore: boolean;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onOpenRecord: (record: SavedPassportRecord) => void;
  onDeleteRecord: (record: SavedPassportRecord) => void;
}

export default function SavedProfilesDrawer({
  isOpen,
  onClose,
  records,
  user,
  isSyncingFirestore,
  onSignInGoogle,
  onSignOut,
  onOpenRecord,
  onDeleteRecord,
}: SavedProfilesDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'Approved by Teacher' | 'Draft Review'
  >('all');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const filtered = records.filter((rec) => {
    const matchesStatus =
      statusFilter === 'all' || rec.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      rec.studentName.toLowerCase().includes(q) ||
      rec.analysis.source_board.toLowerCase().includes(q) ||
      rec.analysis.destination_board.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Saved student transition profiles"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#0F1D16]/35 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            className="flex h-full w-full max-w-xl flex-col border-l border-[#DCE3DB] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E3E9E2] px-6 py-4">
              <div>
                <h2
                  className="text-lg font-semibold text-[#0F1D16]"
                  style={{ fontFamily: 'var(--font-jakarta), sans-serif' }}
                >
                  Saved Demo Profiles
                </h2>
                <p className="text-xs text-[#4A5D52]">
                  Approved student transition plans and Firestore cloud sync
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close saved profiles drawer"
                className="inline-flex items-center gap-1 rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] px-3 py-1.5 text-xs font-medium text-[#2E4035] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            {/* Firebase Auth / Cloud Sync Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E9E2] bg-[#F4F7F3] px-6 py-3">
              <div className="flex items-center gap-2 text-xs text-[#384B40]">
                <Cloud
                  className="h-4 w-4 text-[#0F766E]"
                  aria-hidden="true"
                />
                {user ? (
                  <span>
                    Signed in as{' '}
                    <strong className="font-semibold text-[#0F1D16]">
                      {user.email || user.displayName || 'Teacher'}
                    </strong>
                    {isSyncingFirestore
                      ? ' · Syncing...'
                      : ' · Firestore Synced'}
                  </span>
                ) : (
                  <span>
                    Local browser storage active · Sign in to sync with
                    Firestore
                  </span>
                )}
              </div>
              {user ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 rounded-md border border-[#CFD9CE] bg-white px-2.5 py-1 text-xs font-medium text-[#2E4035] hover:bg-[#ECF3EC]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#166534]"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign in with Google</span>
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E9E2] px-6 py-3">
              <div className="relative min-w-[180px] flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66796E]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search saved student profiles"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search student or board..."
                  className="w-full rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] py-1.5 pl-8 pr-3 text-xs text-[#0F1D16] placeholder:text-[#7E9085] focus:border-[#14532D] focus:bg-white focus:outline-none"
                />
              </div>

              <div
                role="group"
                aria-label="Filter saved profiles"
                className="flex items-center gap-1 rounded-lg border border-[#E0E7DF] bg-[#F3F6F2] p-1"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'Approved by Teacher', label: 'Approved' },
                    { id: 'Draft Review', label: 'Draft' },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`relative whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'text-[#0F1D16]'
                          : 'text-[#5D7065] hover:text-[#0F1D16]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="drawer-filter-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-md bg-white shadow-2xs ring-1 ring-[#DCE3DB]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {filtered.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-medium text-[#26382E]">
                    No saved profiles match your filter.
                  </p>
                  <p className="mt-1 text-xs text-[#5D7065]">
                    Approve a student transition plan in Step 3 to save it here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#E7ECE6]">
                  {filtered.map((rec, idx) => {
                    const m = computePassportMetrics(
                      rec.analysis,
                      rec.verifiedTopics
                    );
                    const approved = rec.status === 'Approved by Teacher';
                    return (
                      <motion.li
                        key={rec.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        className="py-4 first:pt-0"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`inline-flex items-center gap-1 font-semibold ${
                                  approved
                                    ? 'text-[#15803D]'
                                    : 'text-[#B45309]'
                                }`}
                              >
                                {approved ? (
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <AlertTriangle
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>
                                  {approved
                                    ? 'Teacher Approved'
                                    : 'Draft Review'}
                                </span>
                              </span>
                              <span
                                className="text-[#CBD5CA]"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              <span className="text-[#5D7065] tabular-nums">
                                {new Date(rec.createdAt).toLocaleDateString()}
                              </span>
                              {rec.syncedToFirestore && (
                                <>
                                  <span
                                    className="text-[#CBD5CA]"
                                    aria-hidden="true"
                                  >
                                    ·
                                  </span>
                                  <span className="font-medium text-[#0F766E]">
                                    Cloud Synced
                                  </span>
                                </>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-[#0F1D16]">
                              {rec.studentName}
                            </p>
                            <p className="text-xs text-[#384B40]">
                              {rec.analysis.source_board} →{' '}
                              {rec.analysis.destination_board}
                            </p>
                            <p className="text-xs text-[#5D7065] tabular-nums">
                              {m.verifiedEvidenceCount} evidence quotes ·{' '}
                              {m.pendingVerificationCount} unverified flags
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onOpenRecord(rec);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] px-2.5 py-1.5 text-xs font-semibold text-[#1E3126] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC] hover:text-[#14532D]"
                            >
                              <span>Open</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 text-[#15803D]"
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(rec)}
                              aria-label={`Delete '${rec.studentName}'`}
                              className="inline-flex items-center rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] p-1.5 text-[#5D7065] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
