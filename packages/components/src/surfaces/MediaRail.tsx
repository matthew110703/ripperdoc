'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@ripperdoc-chrome77/utils';

export interface MediaRailProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  onViewAll?: () => void;
  children: React.ReactNode;
  className?: string;
}

export const MediaRail: React.FC<MediaRailProps> = ({
  title,
  subtitle,
  viewAllHref,
  onViewAll,
  children,
  className,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    updateScrollState();
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateScrollState, children]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const containerWidth = scrollContainerRef.current.clientWidth || 600;
      const scrollAmount =
        direction === 'left'
          ? -Math.round(containerWidth * 0.75)
          : Math.round(containerWidth * 0.75);
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className={cn('relative w-full space-y-3', className)}>
      {/* Header */}
      <div className="flex items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[var(--rd-color-on-surface)] tracking-tight truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[var(--rd-color-on-surface-variant)] mt-0.5 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {viewAllHref && (
            <a
              href={viewAllHref}
              onClick={
                onViewAll
                  ? (e) => {
                      e.preventDefault();
                      onViewAll();
                    }
                  : undefined
              }
              className="text-xs font-semibold text-[var(--rd-color-primary)] hover:underline px-2 py-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-focus)]"
            >
              See all
            </a>
          )}
          <button
            type="button"
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            aria-label={`Scroll ${title} left`}
            className="hidden sm:inline-flex w-8 h-8 rounded-full items-center justify-center bg-[var(--rd-color-surface-container-high)] hover:bg-[var(--rd-color-surface-container-highest)] disabled:opacity-35 disabled:cursor-default text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/40 transition-colors cursor-pointer text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-focus)]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            aria-label={`Scroll ${title} right`}
            className="hidden sm:inline-flex w-8 h-8 rounded-full items-center justify-center bg-[var(--rd-color-surface-container-high)] hover:bg-[var(--rd-color-surface-container-highest)] disabled:opacity-35 disabled:cursor-default text-[var(--rd-color-on-surface)] border border-[var(--rd-color-outline-variant)]/40 transition-colors cursor-pointer text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rd-color-focus)]"
          >
            ›
          </button>
        </div>
      </div>

      {/* Rail Horizontal Scroll Container */}
      <div
        ref={scrollContainerRef}
        onScroll={updateScrollState}
        className="media-rail-track flex items-center gap-3 sm:gap-4 overflow-x-auto hide-scrollbar py-2 px-1 scroll-smooth"
      >
        {children}
      </div>
    </section>
  );
};
