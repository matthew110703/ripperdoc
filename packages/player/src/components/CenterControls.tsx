'use client';

import React from 'react';
import { Play, Pause, RotateCcw, RotateCw, Loader2 } from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';

interface CenterControlsProps {
  isPlaying: boolean;
  isBuffering: boolean;
  showControls: boolean;
  onTogglePlay: () => void;
  onSeekRelative: (delta: number) => void;
  tapRipple?: { side: 'left' | 'right'; id: number } | null;
}

export const CenterControls: React.FC<CenterControlsProps> = ({
  isPlaying,
  isBuffering,
  showControls,
  onTogglePlay,
  onSeekRelative,
  tapRipple,
}) => {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={cn(
        'absolute inset-0 z-20 flex items-center justify-center pointer-events-none transition-all duration-300',
        isBuffering || (showControls && !isPlaying)
          ? 'opacity-100'
          : 'opacity-0'
      )}
    >
      {/* Mobile Double Tap Ripples */}
      {tapRipple && (
        <div
          key={tapRipple.id}
          className={cn(
            'absolute inset-y-0 w-1/2 flex items-center justify-center pointer-events-none bg-white/10 transition-opacity duration-300',
            tapRipple.side === 'left' ? 'left-0 rounded-r-full' : 'right-0 rounded-l-full'
          )}
        >
          <span className="text-lg sm:text-2xl font-black text-white px-4 py-2 rounded-full bg-black/70 border border-white/15 backdrop-blur-md shadow-xl">
            {tapRipple.side === 'left' ? '-10s' : '+10s'}
          </span>
        </div>
      )}

      {/* Buffering Radar Spinner */}
      {isBuffering ? (
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-white/20 border-t-[var(--rd-color-primary,#b0c6ff)] animate-spin flex items-center justify-center backdrop-blur-md bg-black/40">
            <Loader2 className="w-8 h-8 text-[var(--rd-color-primary,#b0c6ff)] animate-pulse" />
          </div>
          <span className="text-xs sm:text-sm font-semibold tracking-wide text-white/80 drop-shadow">
            Buffering Stream...
          </span>
        </div>
      ) : (
        /* Netflix Center Controls Cluster */
        <div
          className={cn(
            'flex items-center gap-6 sm:gap-10 md:gap-14 transition-all duration-300',
            showControls && !isPlaying
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-95 pointer-events-none'
          )}
        >
          {/* -10s Rewind Button */}
          <button
            type="button"
            onClick={() => onSeekRelative(-10)}
            aria-label="Rewind 10 seconds"
            className="group relative flex flex-col items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/50 hover:bg-black/75 text-white/90 hover:text-white backdrop-blur-md border border-white/15 transition-all hover:scale-110 active:scale-95 shadow-xl"
          >
            <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:-rotate-12" />
            <span className="text-[10px] font-black absolute inset-0 flex items-center justify-center pt-0.5">
              10
            </span>
          </button>

          {/* Giant Center Play/Pause Button */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="group flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border-2 border-white/40 hover:border-white transition-all hover:scale-110 active:scale-95 shadow-2xl"
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 sm:w-10 sm:h-10 fill-current text-white transition-transform group-hover:scale-105" />
            ) : (
              <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current text-white translate-x-0.5 transition-transform group-hover:scale-105" />
            )}
          </button>

          {/* +10s Forward Button */}
          <button
            type="button"
            onClick={() => onSeekRelative(10)}
            aria-label="Fast forward 10 seconds"
            className="group relative flex flex-col items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/50 hover:bg-black/75 text-white/90 hover:text-white backdrop-blur-md border border-white/15 transition-all hover:scale-110 active:scale-95 shadow-xl"
          >
            <RotateCw className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:rotate-12" />
            <span className="text-[10px] font-black absolute inset-0 flex items-center justify-center pt-0.5">
              10
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
