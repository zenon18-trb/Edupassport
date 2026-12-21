'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { X, FileImage, ZoomIn, ZoomOut } from 'lucide-react';

interface EvidenceLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string | null;
  studentName: string;
}

export default function EvidenceLightbox({
  isOpen,
  onClose,
  imageSrc,
  studentName,
}: EvidenceLightboxProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const isDataUrl = Boolean(imageSrc && imageSrc.startsWith('data:'));

  return (
    <AnimatePresence>
      {isOpen && imageSrc && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Student evidence inspection for ${studentName || 'transferring student'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1D16]/45 p-4 backdrop-blur-[2px]"
          onClick={() => {
            setZoomed(false);
            onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DCE3DB] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3E9E2] px-5 py-3.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F1D16]">
                <FileImage
                  className="h-4 w-4 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>
                  Student Evidence Record ·{' '}
                  {studentName || 'Transferring Student'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] px-3 py-1.5 text-xs font-medium text-[#2E4035] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC]"
                >
                  {zoomed ? (
                    <>
                      <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>100%</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>150%</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    onClose();
                  }}
                  aria-label="Close evidence preview"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D4DDD3] bg-[#FAFBF9] px-3 py-1.5 text-xs font-medium text-[#2E4035] transition-colors hover:border-[#14532D]/40 hover:bg-[#ECF3EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Close</span>
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-[#F3F6F2] p-4 sm:p-6">
              <div
                className={`mx-auto overflow-hidden rounded-xl border border-[#DCE3DB] bg-white shadow-sm transition-all duration-300 ${
                  zoomed ? 'max-w-[140%] w-[135%]' : 'max-w-3xl'
                }`}
              >
                {isDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageSrc}
                    alt={`Student report card and notebook work for ${studentName || 'transferring student'}`}
                    referrerPolicy="no-referrer"
                    className="h-auto w-full object-contain"
                  />
                ) : (
                  <Image
                    src={imageSrc}
                    alt={`Student report card and notebook work for ${studentName || 'transferring student'}`}
                    width={1000}
                    height={1280}
                    referrerPolicy="no-referrer"
                    className="h-auto w-full object-contain"
                  />
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
