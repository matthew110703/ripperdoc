'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@ripperdoc-chrome77/utils';

interface Chapter {
  time: number;
  label: string;
}

interface TimelineScrubberProps {
  currentTime: number;
  duration: number;
  bufferedEnd: number;
  onSeek: (seconds: number) => void;
  showPlayhead?: boolean;
  chapters?: Chapter[];
  className?: string;
}

export function formatPlayerTime(seconds: number): string {
  if (!seconds || isNaN(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hrs > 0) {
    return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function getChapterAtTime(chapters: Chapter[] | undefined, time: number): Chapter | null {
  if (!chapters || chapters.length === 0) return null;
  let current: Chapter | null = null;
  for (const ch of chapters) {
    if (time >= ch.time) current = ch;
    else break;
  }
  return current;
}

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  currentTime,
  duration,
  bufferedEnd,
  onSeek,
  showPlayhead = true,
  chapters,
  className,
}) => {
  const barRef = useRef<HTMLDivElement | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);
  const [barWidth, setBarWidth] = useState(0);

  const playedPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedPercent = duration > 0 ? (bufferedEnd / duration) * 100 : 0;

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const bar = barRef.current;
      if (!bar || duration <= 0) return;
      const rect = bar.getBoundingClientRect();
      const pos = Math.max(0, Math.min(clientX - rect.left, rect.width));
      onSeek((pos / rect.width) * duration);
    },
    [duration, onSeek]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const bar = barRef.current;
      if (!bar || duration <= 0) return;
      const rect = bar.getBoundingClientRect();
      const pos = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      setHoverTime((pos / rect.width) * duration);
      setHoverX(pos);
      setBarWidth(rect.width);
      if (isDragging) seekFromClientX(e.clientX);
    },
    [duration, isDragging, seekFromClientX]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(true);
      barRef.current?.setPointerCapture(e.pointerId);
      seekFromClientX(e.clientX);
    },
    [seekFromClientX]
  );

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      barRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const onUp = () => setIsDragging(false);
    window.addEventListener('pointerup', onUp);
    return () => window.removeEventListener('pointerup', onUp);
  }, [isDragging]);

  const hoverChapter =
    hoverTime !== null ? getChapterAtTime(chapters, hoverTime) : null;

  return (
    <div
      className={cn(
        'relative z-40 w-full select-none py-2 pointer-events-auto',
        className
      )}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={() => {
        if (!isDragging) {
          setIsHovering(false);
          setHoverTime(null);
        }
      }}
    >
      <div className="w-full">
        <div
          ref={barRef}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={duration || 0}
          aria-valuenow={currentTime}
          aria-valuetext={formatPlayerTime(currentTime)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (duration <= 0) return;
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              e.stopPropagation();
              onSeek(Math.min(duration, currentTime + 5));
            }
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              e.stopPropagation();
              onSeek(Math.max(0, currentTime - 5));
            }
          }}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className={cn(
            'relative w-full min-h-[5px] rounded-sm bg-white/30 cursor-pointer touch-none',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b0c6ff]',
            'transition-[height] duration-150',
            (isHovering || isDragging) && 'min-h-[8px]'
          )}
        >
          {/* Hover time tooltip (edge-clamped) */}
          {isHovering && hoverTime !== null && !isDragging && (
            <div
              className="absolute -top-10 -translate-x-1/2 px-2 py-1 rounded-md bg-black/90 text-white text-[11px] font-mono font-bold border border-white/20 pointer-events-none z-30 flex flex-col items-center gap-0.5 whitespace-nowrap"
              style={{
                left: `${barWidth > 72 ? Math.max(36, Math.min(hoverX, barWidth - 36)) : hoverX}px`,
              }}
            >
              {hoverChapter && (
                <span className="text-[9px] text-[var(--rd-color-primary,#b0c6ff)] font-semibold tracking-wide max-w-[120px] truncate">
                  {hoverChapter.label}
                </span>
              )}
              <span>{formatPlayerTime(hoverTime)}</span>
            </div>
          )}

          {/* Buffered range */}
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-white/35"
            style={{ width: `${Math.min(100, bufferedPercent)}%` }}
          />
          {/* Played range */}
          <div
            className="absolute inset-y-0 left-0 rounded-sm bg-[var(--rd-color-primary,#b0c6ff)]"
            style={{ width: `${Math.min(100, playedPercent)}%` }}
          />

          {/* Chapter tick marks */}
          {chapters && duration > 0 && chapters.map((ch) => {
            const pct = (ch.time / duration) * 100;
            if (pct <= 0 || pct >= 100) return null;
            return (
              <div
                key={ch.time}
                aria-hidden
                className="absolute inset-y-0 w-px bg-black/60 pointer-events-none"
                style={{ left: `${pct}%` }}
              />
            );
          })}

          {/* Playhead thumb */}
          {(showPlayhead || isHovering || isDragging) && (
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[var(--rd-color-primary,#b0c6ff)] shadow-md pointer-events-none transition-transform duration-100"
              style={{ left: `${Math.min(100, Math.max(0, playedPercent))}%` }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
