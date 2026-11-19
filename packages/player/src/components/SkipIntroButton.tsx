'use client';

import React from 'react';
import { SkipForward } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@ripperdoc-chrome77/utils';

interface SkipIntroButtonProps {
  currentTime: number;
  skipIntro: { start: number; end: number };
  onSkip: () => void;
  className?: string;
}

export const SkipIntroButton: React.FC<SkipIntroButtonProps> = ({
  currentTime,
  skipIntro,
  onSkip,
  className,
}) => {
  const visible = currentTime >= skipIntro.start && currentTime < skipIntro.end;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="skip-intro"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'absolute bottom-[5.5rem] sm:bottom-[7rem] right-4 sm:right-8 z-30 pointer-events-auto',
            className
          )}
        >
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip intro"
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl',
              'bg-[#0b0d13]/90',
              'border border-[#b0c6ff]/60',
              'text-white font-bold text-sm',
              'hover:bg-[#b0c6ff]/20',
              'hover:border-[#b0c6ff]',
              'active:scale-95 transition-all duration-150',
              'backdrop-blur-md shadow-lg'
            )}
          >
            <SkipForward className="w-4 h-4 text-[var(--rd-color-primary,#b0c6ff)]" />
            <span>Skip Intro</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
