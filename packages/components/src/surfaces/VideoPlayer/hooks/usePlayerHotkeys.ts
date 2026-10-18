import { useEffect } from 'react';

export interface UsePlayerHotkeysOptions {
  togglePlay: () => void;
  toggleFullscreen: () => void;
  toggleMute: () => void;
  seekRelative: (seconds: number) => void;
  handleVolumeChange: (newVolume: number) => void;
  volume: number;
  selectSubtitle: (id: number) => void;
  currentSubtitle: number;
  onCloseMenu: () => void;
  resetHideTimer: () => void;
}

export function usePlayerHotkeys({
  togglePlay,
  toggleFullscreen,
  toggleMute,
  seekRelative,
  handleVolumeChange,
  volume,
  selectSubtitle,
  currentSubtitle,
  onCloseMenu,
  resetHideTimer,
}: UsePlayerHotkeysOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid intercepting keystrokes inside form controls
      const tag = (document.activeElement as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          resetHideTimer();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          resetHideTimer();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          resetHideTimer();
          break;
        case 'arrowleft':
          e.preventDefault();
          seekRelative(-5);
          resetHideTimer();
          break;
        case 'arrowright':
          e.preventDefault();
          seekRelative(5);
          resetHideTimer();
          break;
        case 'j':
          e.preventDefault();
          seekRelative(-10);
          resetHideTimer();
          break;
        case 'l':
          e.preventDefault();
          seekRelative(10);
          resetHideTimer();
          break;
        case 'arrowup':
          e.preventDefault();
          handleVolumeChange(volume + 0.1);
          resetHideTimer();
          break;
        case 'arrowdown':
          e.preventDefault();
          handleVolumeChange(volume - 0.1);
          resetHideTimer();
          break;
        case 'c':
          e.preventDefault();
          selectSubtitle(currentSubtitle === -1 ? 0 : -1);
          resetHideTimer();
          break;
        case 'escape':
          onCloseMenu();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    togglePlay,
    toggleFullscreen,
    toggleMute,
    seekRelative,
    handleVolumeChange,
    volume,
    selectSubtitle,
    currentSubtitle,
    onCloseMenu,
    resetHideTimer,
  ]);
}
