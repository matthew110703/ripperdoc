'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { ActivePanel } from './usePlayerState';

interface UsePlayerGesturesProps {
  isPlaying: boolean;
  activePanel: ActivePanel;
  showControls: boolean;
  setShowControls: (v: boolean) => void;
  seekRelative: (delta: number) => void;
}

export function usePlayerGestures({
  isPlaying,
  activePanel,
  showControls,
  setShowControls,
  seekRelative,
}: UsePlayerGesturesProps) {
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rippleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tapRipple, setTapRipple] = useState<{ side: 'left' | 'right'; id: number } | null>(null);
  const lastTapRef = useRef<{ time: number; x: number }>({ time: 0, x: 0 });

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (isPlaying && activePanel === null) {
      hideTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3500);
    }
  }, [isPlaying, activePanel, setShowControls]);

  const resetIdleTimer = useCallback(() => {
    if (!showControls) setShowControls(true);
    scheduleHide();
  }, [showControls, setShowControls, scheduleHide]);

  // Auto-hide controls automatically when playback starts or a side panel closes
  useEffect(() => {
    if (isPlaying && activePanel === null) {
      scheduleHide();
    } else if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [isPlaying, activePanel, scheduleHide]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
    };
  }, []);

  const handleTouch = useCallback(
    (e: React.TouchEvent<HTMLDivElement>, container: HTMLDivElement | null): 'single' | 'double' => {
      if (!container) return 'single';
      const now = Date.now();
      const touch = e.changedTouches[0];
      if (!touch) return 'single';
      const rect = container.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const isLeft = x < rect.width / 2;

      if (now - lastTapRef.current.time < 300) {
        if (isLeft) {
          seekRelative(-10);
          setTapRipple({ side: 'left', id: now });
        } else {
          seekRelative(10);
          setTapRipple({ side: 'right', id: now });
        }
        if (rippleTimerRef.current) clearTimeout(rippleTimerRef.current);
        rippleTimerRef.current = setTimeout(() => setTapRipple(null), 650);
        lastTapRef.current = { time: 0, x: 0 };
        resetIdleTimer();
        return 'double';
      }

      lastTapRef.current = { time: now, x };
      return 'single';
    },
    [seekRelative, resetIdleTimer]
  );

  return { tapRipple, resetIdleTimer, handleTouch };
}
