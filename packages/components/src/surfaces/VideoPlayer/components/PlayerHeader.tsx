import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';

export interface PlayerHeaderProps {
  title?: string;
  subtitle?: string;
  brandTitle?: string;
  currentQualityLabel?: string;
  showControls: boolean;
  onBack?: () => void;
}

export const PlayerHeader: React.FC<PlayerHeaderProps> = ({
  title,
  subtitle,
  brandTitle = 'Netwatch',
  currentQualityLabel = '4K DIRECT HLS',
  showControls,
  onBack,
}) => {
  return (
    <>
      {/* Top Gradient Vignette */}
      <div
        className={cn(
          'absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-black/95 via-black/50 to-transparent pointer-events-none z-20 transition-opacity duration-300',
          showControls ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Header Bar */}
      <header
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'absolute top-0 inset-x-0 z-30 px-4 sm:px-8 md:px-12 py-4 md:py-6 flex items-center justify-between transition-all duration-300 select-none',
          showControls
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none -translate-y-2'
        )}
      >
        <div className="flex items-center gap-3 md:gap-4 max-w-[70%]">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="p-2 sm:p-2.5 rounded-full bg-black/40 hover:bg-white/20 text-white backdrop-blur-md border border-white/10 transition-all hover:scale-105 active:scale-95 group/back cursor-pointer"
              aria-label="Go back"
            >
              <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 transition-transform group-hover/back:-translate-x-0.5" />
            </button>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[var(--rd-color-primary,#b0c6ff)] text-[var(--rd-color-on-primary,#002d6e)] uppercase tracking-wider shadow-sm shrink-0">
                {brandTitle}
              </span>
              <h3 className="text-sm sm:text-base md:text-lg font-bold text-white drop-shadow-md truncate tracking-wide">
                {title || 'Transmission Stream'}
              </h3>
            </div>
            {subtitle && (
              <p className="text-xs text-white/75 truncate mt-0.5 drop-shadow-sm font-medium">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-mono font-medium text-white/95 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            <span>{currentQualityLabel}</span>
          </span>
        </div>
      </header>
    </>
  );
};
