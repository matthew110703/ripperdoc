'use client';

import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@ripperdoc-chrome77/utils';

export interface MediaCardProps {
  id: string | number;
  title: string;
  posterUrl: string;
  backdropUrl?: string;
  badge?: string;
  rating?: number | string;
  year?: string | number;
  matchPercentage?: number;
  variant?: 'poster' | 'backdrop' | 'ranked';
  rank?: number;
  meta?: string;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  id,
  title,
  posterUrl,
  backdropUrl,
  badge,
  rating,
  year,
  matchPercentage,
  variant = 'poster',
  rank,
  meta,
  isActive = false,
  onClick,
  className,
}) => {
  const imageUrl = variant === 'backdrop' && backdropUrl ? backdropUrl : posterUrl;

  const aspectClass =
    variant === 'backdrop'
      ? 'media-card-backdrop w-60 sm:w-72 md:w-80 min-w-[240px] sm:min-w-[288px] md:min-w-[320px] shrink-0 flex-none aspect-video'
      : variant === 'ranked'
      ? 'media-card-ranked w-36 sm:w-44 md:w-52 min-w-[144px] sm:min-w-[176px] md:min-w-[208px] shrink-0 flex-none aspect-[2/3]'
      : 'media-card-poster w-32 sm:w-40 md:w-48 min-w-[128px] sm:min-w-[160px] md:min-w-[192px] shrink-0 flex-none aspect-[2/3]';

  const styleMap = {
    backdrop: {
      flex: '0 0 auto',
      flexShrink: 0,
      minWidth: '280px',
      width: '280px',
      aspectRatio: '16 / 9',
    },
    ranked: {
      flex: '0 0 auto',
      flexShrink: 0,
      minWidth: '180px',
      width: '180px',
      aspectRatio: '2 / 3',
    },
    poster: {
      flex: '0 0 auto',
      flexShrink: 0,
      minWidth: '160px',
      width: '160px',
      aspectRatio: '2 / 3',
    },
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onClick={onClick}
      style={styleMap[variant]}
      className={cn(
        'group relative rounded-lg overflow-hidden bg-[var(--rd-color-surface-container,#201f1f)] border border-[var(--rd-color-outline-variant)]/30 hover:border-[var(--rd-color-primary)] cursor-pointer select-none transition-all duration-300 shadow-sm hover:shadow-lg',
        aspectClass,
        className
      )}
    >
      {/* Poster or Backdrop Image */}
      <img
        src={imageUrl}
        alt={title}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />

      {/* Top Badge */}
      {badge && (
        <div className="absolute top-2 left-2 z-10 bg-[var(--rd-color-error,#ba1a1a)] text-[var(--rd-color-on-error,#ffffff)] font-bold text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider shadow-md">
          {badge}
        </div>
      )}

      {/* Ranked Number Overlay for Top 10 Rails */}
      {variant === 'ranked' && rank !== undefined && (
        <div className="absolute bottom-1 left-2 z-20 pointer-events-none select-none">
          <span className="font-extrabold text-5xl sm:text-6xl md:text-7xl font-sans tracking-tighter text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] leading-none stroke-black stroke-2">
            {rank}
          </span>
        </div>
      )}

      {/* Active Indicator */}
      {isActive && (
        <div className="absolute top-2 right-2 z-10 w-2.5 h-2.5 rounded-full bg-[var(--rd-color-primary)] shadow-[0_0_8px_var(--rd-color-primary)]" />
      )}

      {/* Hover Info Overlay with High-Contrast Text for All Themes */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 text-white">
        <h3 className="font-sans font-bold text-sm text-white line-clamp-1 leading-snug drop-shadow-sm">
          {title}
        </h3>
        <div className="flex items-center justify-between mt-1 text-[11px] text-zinc-300">
          <div className="flex items-center gap-1.5">
            {matchPercentage && (
              <span className="text-[var(--rd-color-primary,#558dff)] font-bold">{matchPercentage}%</span>
            )}
            {year && <span>{year}</span>}
            {meta && <span className="line-clamp-1 text-zinc-400">{meta}</span>}
          </div>
          {rating && (
            <span className="flex items-center gap-0.5 text-amber-300 font-semibold drop-shadow-sm">
              ★ {typeof rating === 'number' ? rating.toFixed(1) : rating}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};
