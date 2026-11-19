'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@ripperdoc-chrome77/utils';

interface VolumeSliderProps {
  volume: number;
  isMuted: boolean;
  onChange: (val: number) => void;
  className?: string;
}

export const VolumeSlider: React.FC<VolumeSliderProps> = ({
  volume,
  isMuted,
  onChange,
  className,
}) => {
  const barRef = useRef<HTMLDivElement | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const displayVolume = isMuted ? 0 : volume;
  const filledPercent = displayVolume * 100;

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const bar = barRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      const pos = Math.max(0, Math.min(clientX - rect.left, rect.width));
      onChange(pos / rect.width);
    },
    [onChange]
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

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isDragging) seekFromClientX(e.clientX);
    },
    [isDragging, seekFromClientX]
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

  return (
    <div
      className={cn('relative flex items-center w-20 sm:w-28 h-6 select-none', className)}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={() => !isDragging && setIsHovering(false)}
    >
      <div
        ref={barRef}
        role="slider"
        aria-label="Volume"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(filledPercent)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            e.stopPropagation();
            onChange(Math.min(1, displayVolume + 0.05));
          }
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            e.stopPropagation();
            onChange(Math.max(0, displayVolume - 0.05));
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={cn(
          'relative w-full rounded-full bg-white/30 cursor-pointer touch-none transition-[height] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b0c6ff]',
          isHovering || isDragging ? 'h-[6px]' : 'h-[4px]'
        )}
      >
        {/* Filled portion */}
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-[var(--rd-color-primary,#b0c6ff)]"
          style={{ width: `${Math.min(100, filledPercent)}%` }}
        />
        {/* Thumb */}
        {(isHovering || isDragging) && (
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[var(--rd-color-primary,#b0c6ff)] shadow-md pointer-events-none"
            style={{ left: `${Math.min(100, Math.max(0, filledPercent))}%` }}
          />
        )}
      </div>
    </div>
  );
};
