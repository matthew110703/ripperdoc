'use client';

import React from 'react';
import { SkipForward, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@ripperdoc-chrome77/utils';
import { PlayerEpisode } from '../types/player.types';

interface NextEpisodeBannerProps {
  nextEpisode: PlayerEpisode | null;
  remainingSeconds: number;
  onPlayNext: () => void;
  onDismiss: () => void;
  className?: string;
}

export const NextEpisodeBanner: React.FC<NextEpisodeBannerProps> = ({
  nextEpisode,
  remainingSeconds,
  onPlayNext,
  onDismiss,
  className,
}) => {
  const visible = nextEpisode !== null && remainingSeconds > 0 && remainingSeconds <= 30;
  const countdownPercent = Math.max(0, Math.min(100, ((30 - remainingSeconds) / 30) * 100));

  const stillUrl = nextEpisode?.stillPath
    ? nextEpisode.stillPath.startsWith('http')
      ? nextEpisode.stillPath
      : `https://image.tmdb.org/t/p/w500${nextEpisode.stillPath}`
    : null;

  return (
    <AnimatePresence>
      {visible && nextEpisode && (
        <motion.div
          key="next-episode-banner"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28, mass: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'absolute bottom-[5.5rem] sm:bottom-[7rem] right-4 sm:right-8 z-30 pointer-events-auto',
            'w-[min(340px,90vw)]',
            className
          )}
        >
          <div className="rounded-2xl overflow-hidden bg-[#0b0d13]/95 text-white border border-white/15 shadow-2xl backdrop-blur-lg">
            {/* Countdown bar */}
            <div className="h-0.5 w-full bg-white/10">
              <div
                className="h-full bg-[#b0c6ff] transition-[width] duration-1000 ease-linear"
                style={{ width: `${countdownPercent}%` }}
              />
            </div>

            <div className="flex items-center gap-3 p-3">
              {/* Thumbnail */}
              <div className="relative w-24 aspect-video rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                {stillUrl ? (
                  <img src={stillUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Play className="w-4 h-4 text-white/30" />
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold text-white/50 uppercase tracking-wide">
                  Up next
                </p>
                <p className="text-sm font-bold text-white truncate mt-0.5">
                  {nextEpisode.episodeNumber}. {nextEpisode.title}
                </p>
                <p className="text-[11px] text-white/50 mt-0.5">
                  {Math.ceil(remainingSeconds)}s remaining
                </p>
              </div>

              {/* Play button */}
              <button
                type="button"
                onClick={onPlayNext}
                aria-label="Play next episode"
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--rd-color-primary,#b0c6ff)] text-[var(--rd-color-on-primary,#002d6f)] font-bold text-xs hover:opacity-90 active:scale-95 transition-all"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Play</span>
              </button>
            </div>

            {/* Dismiss */}
            <div className="flex justify-end px-3 pb-2">
              <button
                type="button"
                onClick={onDismiss}
                className="text-[10px] text-white/40 hover:text-white/70 transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
