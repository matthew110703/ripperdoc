'use client';

import React, { useRef } from 'react';
import { cn } from '@ripperdoc-chrome77/utils';

export interface MediaRailProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  children: React.ReactNode;
  className?: string;
}

export const MediaRail: React.FC<MediaRailProps> = ({
  title,
  subtitle,
  viewAllHref,
  children,
  className,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const containerWidth = scrollContainerRef.current.clientWidth || 600;
      const scrollAmount = direction === 'left' ? -Math.round(containerWidth * 0.75) : Math.round(containerWidth * 0.75);
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className={cn('relative w-full space-y-3', className)}>
      {/* Header */}
      <div className="flex items-end justify-between px-1">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-[var(--rd-color-on-surface)] tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[var(--rd-color-on-surface-variant)] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {viewAllHref && (
            <a
              href={viewAllHref}
              className="text-xs font-semibold text-[var(--rd-color-primary)] hover:underline mr-1"
            >
              See all
            </a>
          )}
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label="Scroll left"
            className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--rd-color-surface-container-high)] hover:bg-[var(--rd-color-surface-container-highest)] text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/40 transition-colors cursor-pointer text-sm shadow-sm"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label="Scroll right"
            className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--rd-color-surface-container-high)] hover:bg-[var(--rd-color-surface-container-highest)] text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/40 transition-colors cursor-pointer text-sm shadow-sm"
          >
            ›
          </button>
        </div>
      </div>

      {/* Rail Horizontal Scroll Container */}
      <div
        ref={scrollContainerRef}
        className="media-rail-track flex items-center gap-3 sm:gap-4 overflow-x-auto hide-scrollbar py-2 px-1 scroll-smooth"
      >
        {children}
      </div>
    </section>
  );
};
