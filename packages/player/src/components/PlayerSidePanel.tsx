'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@ripperdoc-chrome77/utils';

/** Inset for backdrop when panel is open — inline so hosts without Tailwind arbitrary utilities still work */
export const PLAYER_SIDE_PANEL_INSET_RIGHT = 'min(408px, 92vw)';

interface PlayerSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const gentleSpring = { type: 'spring' as const, stiffness: 240, damping: 28, mass: 0.9 };

export const PlayerSidePanel: React.FC<PlayerSidePanelProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  className,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    return () => {
      prev?.focus();
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[65] sm:absolute sm:inset-0 sm:z-40 bg-black/60 cursor-default pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          />

          {/* Panel — Bottom sheet on mobile (< sm), full-height floating glass drawer on desktop (sm+) */}
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, x: 20, y: 8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 20, y: 8 }}
            transition={gentleSpring}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'fixed inset-x-0 bottom-0 z-[70] max-h-[82dvh] rounded-t-3xl',
              'sm:absolute sm:top-3 sm:bottom-3 sm:right-3 sm:left-auto sm:z-50 sm:w-[min(392px,92vw)] sm:max-h-none sm:rounded-2xl',
              'flex flex-col pointer-events-auto overflow-hidden',
              'bg-[#0a0d14]/94 text-white',
              'border border-white/[0.12] ring-1 ring-inset ring-white/[0.06]',
              'shadow-[0_24px_64px_rgba(0,0,0,0.8)]',
              'backdrop-blur-2xl',
              className
            )}
          >
            {/* Mobile Drag Handle */}
            <div
              className="w-10 h-1 rounded-full bg-white/25 mx-auto mt-2.5 mb-0.5 sm:hidden shrink-0"
              aria-hidden="true"
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-white/10 flex-shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                {icon && (
                  <div className="w-8 h-8 rounded-xl bg-[#b0c6ff]/15 border border-[#b0c6ff]/25 flex items-center justify-center text-[#b0c6ff] shrink-0">
                    {icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="text-sm font-bold tracking-tight text-white truncate">
                    {title}
                  </h4>
                  {subtitle && (
                    <p className="text-[11px] text-white/55 truncate leading-tight mt-0.5">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white hover:scale-105 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b0c6ff] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
