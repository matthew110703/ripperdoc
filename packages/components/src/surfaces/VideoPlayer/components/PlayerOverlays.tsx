import React from 'react';
import { Play, Loader2 } from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';
import { IconReplay10, IconForward10 } from './PlayerIcons';

export interface PlayerOverlaysProps {
  isPlaying: boolean;
  isBuffering: boolean;
  showControls: boolean;
  tapRipple: 'left' | 'right' | null;
  onTogglePlay: () => void;
}

export const PlayerOverlays: React.FC<PlayerOverlaysProps> = ({
  isPlaying,
  isBuffering,
  showControls,
  tapRipple,
  onTogglePlay,
}) => {
  return (
    <>
      {/* 1. Ambient Inset Edge Glow */}
      <div className="absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.85)] pointer-events-none z-15" />

      {/* 2. Bottom Gradient Vignette */}
      <div
        className={cn(
          'absolute bottom-0 inset-x-0 h-60 bg-gradient-to-t from-black/95 via-black/70 to-transparent pointer-events-none z-20 transition-opacity duration-300',
          showControls ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* 3. Buffering Spinner Overlay */}
      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-25 bg-black/40 backdrop-blur-[3px] transition-all">
          <div className="flex flex-col items-center gap-3">
            <div className="relative flex items-center justify-center">
              <Loader2 className="w-12 h-12 text-[var(--rd-color-primary,#b0c6ff)] animate-spin" />
              <div className="absolute w-6 h-6 rounded-full bg-[var(--rd-color-primary,#b0c6ff)]/30 animate-ping" />
            </div>
            <span className="text-xs font-mono font-bold text-white tracking-widest uppercase drop-shadow-md">
              Buffering Transmission
            </span>
          </div>
        </div>
      )}

      {/* 4. Center Splash Play Button (Shown when paused and not buffering) */}
      {!isPlaying && !isBuffering && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePlay();
          }}
          className="absolute inset-0 m-auto w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center bg-black/60 hover:bg-[var(--rd-color-primary,#b0c6ff)] text-white hover:text-[var(--rd-color-on-primary,#002d6e)] backdrop-blur-md border border-white/25 shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 z-25 group cursor-pointer"
          aria-label="Play video"
        >
          <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-current ml-1 transition-transform group-hover:scale-105" />
        </button>
      )}

      {/* 5. Mobile Double-tap Skip Ripple Indicators */}
      {tapRipple === 'left' && (
        <div className="absolute inset-y-0 left-0 w-1/3 flex items-center justify-center pointer-events-none z-30 bg-white/10 backdrop-blur-xs animate-pulse rounded-r-3xl">
          <div className="flex flex-col items-center gap-2 text-[var(--rd-color-primary,#b0c6ff)] font-bold">
            <IconReplay10 className="w-10 h-10 animate-spin" />
            <span className="text-xs font-mono font-bold tracking-wider">-10s</span>
          </div>
        </div>
      )}
      {tapRipple === 'right' && (
        <div className="absolute inset-y-0 right-0 w-1/3 flex items-center justify-center pointer-events-none z-30 bg-white/10 backdrop-blur-xs animate-pulse rounded-l-3xl">
          <div className="flex flex-col items-center gap-2 text-[var(--rd-color-primary,#b0c6ff)] font-bold">
            <IconForward10 className="w-10 h-10 animate-spin" />
            <span className="text-xs font-mono font-bold tracking-wider">+10s</span>
          </div>
        </div>
      )}
    </>
  );
};
