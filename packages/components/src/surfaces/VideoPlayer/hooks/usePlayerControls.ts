import { useState, useRef, useCallback, useEffect } from 'react';

export interface UsePlayerControlsOptions {
  isPlaying: boolean;
  seekRelative: (seconds: number) => void;
}

export type ActiveMenuType = 'none' | 'quality' | 'speed' | 'subtitles';

export function usePlayerControls({ isPlaying, seekRelative }: UsePlayerControlsOptions) {
  const [showControls, setShowControls] = useState<boolean>(true);
  const [activeMenu, setActiveMenu] = useState<ActiveMenuType>('none');
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState<number>(0);
  const [tapRipple, setTapRipple] = useState<'left' | 'right' | null>(null);

  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTapRef = useRef<{ time: number; x: number }>({ time: 0, x: 0 });

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    // Only auto-hide when playing and no menu is open
    if (isPlaying && activeMenu === 'none') {
      hideTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  }, [isPlaying, activeMenu]);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, [resetHideTimer]);

  const handleTouch = useCallback(
    (e: React.TouchEvent<HTMLDivElement>, container: HTMLElement | null) => {
      const now = Date.now();
      const touch = e.touches[0];
      if (!touch || !container) return;

      const rect = container.getBoundingClientRect();
      const touchX = touch.clientX - rect.left;
      const isLeftSide = touchX < rect.width * 0.35;
      const isRightSide = touchX > rect.width * 0.65;

      // Double tap check (< 300ms)
      if (now - lastTapRef.current.time < 300) {
        if (isLeftSide) {
          seekRelative(-10);
          setTapRipple('left');
          setTimeout(() => setTapRipple(null), 600);
        } else if (isRightSide) {
          seekRelative(10);
          setTapRipple('right');
          setTimeout(() => setTapRipple(null), 600);
        }
      } else {
        setShowControls((prev) => !prev);
      }

      lastTapRef.current = { time: now, x: touchX };
    },
    [seekRelative]
  );

  return {
    showControls,
    setShowControls,
    activeMenu,
    setActiveMenu,
    hoverTime,
    setHoverTime,
    hoverPosition,
    setHoverPosition,
    tapRipple,
    resetHideTimer,
    handleTouch,
  };
}
