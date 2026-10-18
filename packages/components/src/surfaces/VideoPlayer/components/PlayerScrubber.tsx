import React, { useRef } from 'react';
import { formatTime, calculateProgress, calculateBuffered } from '../VideoPlayer.helpers';

export interface PlayerScrubberProps {
  currentTime: number;
  duration: number;
  bufferedEnd: number;
  hoverTime: number | null;
  hoverPosition: number;
  setHoverTime: (time: number | null) => void;
  setHoverPosition: (pos: number) => void;
  onSeek: (targetSeconds: number) => void;
  onResetTimer: () => void;
}

export const PlayerScrubber: React.FC<PlayerScrubberProps> = ({
  currentTime,
  duration,
  bufferedEnd,
  hoverTime,
  hoverPosition,
  setHoverTime,
  setHoverPosition,
  onSeek,
  onResetTimer,
}) => {
  const barRef = useRef<HTMLDivElement>(null);

  const progressPercent = calculateProgress(currentTime, duration);
  const bufferPercent = calculateBuffered(bufferedEnd, duration);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = barRef.current;
    if (!bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(percent * duration);
    onResetTimer();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = barRef.current;
    if (!bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverTime(percent * duration);
    setHoverPosition(percent * 100);
  };

  return (
    <div
      ref={barRef}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoverTime(null)}
      className="w-full h-7 flex items-center cursor-pointer group/timeline relative py-2 select-none"
      aria-label="Seek timeline"
      role="slider"
      aria-valuenow={currentTime}
      aria-valuemin={0}
      aria-valuemax={duration}
    >
      {/* Floating Hover Time Preview Tooltip */}
      {hoverTime !== null && (
        <div
          className="absolute bottom-full mb-3 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-black/90 backdrop-blur-md border border-white/20 text-white font-mono text-xs shadow-2xl flex flex-col items-center pointer-events-none z-50 tabular-nums font-semibold tracking-wider"
          style={{ left: `${hoverPosition}%` }}
        >
          <span>{formatTime(hoverTime)}</span>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-black/90" />
        </div>
      )}

      {/* Progress Track Container (5px base height, expands to 8px on hover) */}
      <div
        className="w-full h-[5px] group-hover/timeline:h-[8px] rounded-full overflow-hidden relative transition-all duration-200"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.25)',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.6)',
        }}
      >
        {/* Buffered Progress Range */}
        <div
          className="absolute top-0 bottom-0 left-0 rounded-full transition-all duration-200"
          style={{
            width: `${bufferPercent}%`,
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
          }}
        />

        {/* Played Progress Bar */}
        <div
          className="absolute top-0 bottom-0 left-0 rounded-full"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: 'var(--rd-color-primary, #b0c6ff)',
            boxShadow: '0 0 10px rgba(176, 198, 255, 0.8)',
          }}
        />
      </div>

      {/* Scrubber Thumb Handle (Always vertically centered on track) */}
      <div
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 group-hover/timeline:w-4 group-hover/timeline:h-4 rounded-full bg-white transition-all duration-150 pointer-events-none"
        style={{
          left: `${progressPercent}%`,
          boxShadow: '0 0 10px rgba(255, 255, 255, 0.9), 0 2px 4px rgba(0,0,0,0.5)',
          border: '2px solid var(--rd-color-primary, #b0c6ff)',
        }}
      />
    </div>
  );
};
