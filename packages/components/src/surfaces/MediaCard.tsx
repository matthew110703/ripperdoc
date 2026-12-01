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
  subtitle?: string;
  progress?: number;
  isActive?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  id: _id,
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
  subtitle,
  progress,
  isActive = false,
  href,
  onClick,
  className,
}) => {
  const imageUrl = variant === 'backdrop' && backdropUrl ? backdropUrl : posterUrl;
  const isVertical = variant === 'poster' || variant === 'ranked';

  const widthClass =
    variant === 'backdrop'
      ? 'media-card-backdrop w-[250px] sm:w-[290px] md:w-[320px]'
      : variant === 'ranked'
      ? 'media-card-ranked w-[156px] sm:w-[188px] md:w-[212px]'
      : 'media-card-poster w-[140px] sm:w-[176px] md:w-[196px]';

  const hasValidMatch = typeof matchPercentage === 'number' && matchPercentage > 0;
  const hasValidRating =
    typeof rating === 'number'
      ? rating > 0
      : typeof rating === 'string' && rating.trim().length > 0 && rating !== '0';
  const clampedProgress =
    typeof progress === 'number' && Number.isFinite(progress)
      ? Math.min(100, Math.max(0, progress))
      : null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  const cardClassName = cn(
    'group relative flex flex-col shrink-0 flex-none rounded-lg bg-transparent border-0 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-focus)] focus-visible:ring-offset-2',
    widthClass,
    className
  );

  const cardBody = (
    <>
      <div
        className={cn(
          'relative overflow-hidden rounded-lg bg-[var(--rd-color-surface-container)] border border-[var(--rd-color-outline-variant)]/30 group-hover:border-[var(--rd-color-primary)] shadow-sm group-hover:shadow-lg transition-all',
          variant === 'backdrop' ? 'aspect-video' : 'aspect-[2/3]'
        )}
      >
      <img
        src={imageUrl}
        alt=""
        loading="lazy"
        decoding="async"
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
        <div className="absolute bottom-1.5 left-2 z-20 pointer-events-none select-none">
          <span className="font-extrabold text-5xl sm:text-6xl font-sans tracking-tighter text-white leading-none [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]">
            {rank}
          </span>
        </div>
      )}

      {/* Active Indicator */}
      {isActive && (
        <div className="absolute top-2 right-2 z-10 w-2.5 h-2.5 rounded-full bg-[var(--rd-color-primary)] shadow-[0_0_8px_var(--rd-color-primary)]" />
      )}

      {isVertical ? (
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/95 via-black/55 to-black/20 sm:backdrop-blur-[1.5px] opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-all duration-300 ease-out pointer-events-none">
          <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 text-center sm:translate-y-[calc(-50%+6px)] sm:group-hover:-translate-y-1/2 sm:group-focus-within:-translate-y-1/2 transition-transform duration-300 ease-out">
            {subtitle && (
              <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-300 mb-1 line-clamp-1">
                {subtitle}
              </span>
            )}
            <h3 className="font-sans font-bold text-sm sm:text-[15px] tracking-tight text-white line-clamp-2 leading-snug [text-shadow:0_2px_12px_rgba(0,0,0,0.95)]">
              {title}
            </h3>
          </div>
          <div className="absolute bottom-2.5 right-2.5 flex items-center justify-end gap-2">
            {hasValidRating && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 border border-amber-400/35 text-amber-300 text-xs sm:text-[13px] font-extrabold tracking-tight shadow-sm tabular-nums">
                <span aria-hidden="true" className="text-amber-400">★</span>
                {typeof rating === 'number' ? rating.toFixed(1) : rating}
              </span>
            )}
            {year && (
              <span className="text-[11px] sm:text-xs font-semibold text-zinc-200/90 tabular-nums drop-shadow-sm">
                {year}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-0 sm:inset-0 z-10 bg-gradient-to-t from-black/95 via-black/55 to-black/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-all duration-300 ease-out flex flex-col justify-end p-3 sm:p-3.5 text-white pointer-events-none">
          <div className="sm:translate-y-1.5 sm:group-hover:translate-y-0 sm:group-focus-within:translate-y-0 transition-transform duration-300 ease-out">
            {subtitle && (
              <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-300 mb-0.5 line-clamp-1">
                {subtitle}
              </span>
            )}
            <h3 className="font-sans font-bold text-sm sm:text-[15px] tracking-tight text-white line-clamp-1 leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              {title}
            </h3>
            <div className="flex items-center justify-between mt-1.5 gap-2">
              <div className="flex items-center gap-2 min-w-0 overflow-hidden text-[11px] text-zinc-300">
                {hasValidMatch && (
                  <span className="text-emerald-300 font-bold shrink-0">{matchPercentage}% Match</span>
                )}
                {meta && (
                  <span className="hidden sm:inline-block truncate min-w-0 text-zinc-300/90">
                    {meta}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {hasValidRating && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 border border-amber-400/35 text-amber-300 text-xs sm:text-[13px] font-extrabold tracking-tight shadow-sm tabular-nums">
                    <span aria-hidden="true" className="text-amber-400">★</span>
                    {typeof rating === 'number' ? rating.toFixed(1) : rating}
                  </span>
                )}
                {year && (
                  <span className="text-[11px] sm:text-xs font-semibold text-zinc-200/90 tabular-nums drop-shadow-sm">
                    {year}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {clampedProgress !== null && clampedProgress > 0 && (
        <div className="absolute bottom-0 inset-x-0 z-20 h-1 bg-white/25">
          <div
            className="h-full bg-[var(--rd-color-primary,#558dff)] transition-all"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      )}
      </div>
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        aria-label={title}
        whileHover={{ y: -4, scale: 1.02 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={(e) => {
          if (onClick && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
            e.preventDefault();
            onClick();
          }
        }}
        className={cardClassName}
      >
        {cardBody}
      </motion.a>
    );
  }

  return (
    <motion.div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? title : undefined}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={cardClassName}
    >
      {cardBody}
    </motion.div>
  );
};
