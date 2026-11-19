'use client';

import React from 'react';
import { ArrowLeft, ListVideo } from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';

interface HeaderBarProps {
  title: string;
  subtitle?: string;
  season?: number;
  showEpisodesButton?: boolean;
  showControls: boolean;
  onBack?: () => void;
  onOpenEpisodes?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  title,
  subtitle,
  season,
  showEpisodesButton = false,
  showControls,
  onBack,
  onOpenEpisodes,
}) => {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={cn(
        'absolute top-0 inset-x-0 z-20 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between',
        'bg-gradient-to-b from-black/85 via-black/40 to-transparent',
        'transition-all duration-300 motion-reduce:transition-none',
        showControls
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-2 pointer-events-none'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center bg-black/50 hover:bg-black/70 text-white border border-white/10 hover:scale-105 active:scale-95 transition-all duration-150"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-white truncate drop-shadow-md leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-white/70 truncate leading-tight mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {showEpisodesButton && onOpenEpisodes && (
        <button
          type="button"
          onClick={onOpenEpisodes}
          className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 hover:scale-105 active:scale-95 transition-all duration-150 backdrop-blur-sm"
        >
          <ListVideo className="w-4 h-4" />
          <span>{season ? `S${season} Episodes` : 'Episodes'}</span>
        </button>
      )}
    </div>
  );
};
