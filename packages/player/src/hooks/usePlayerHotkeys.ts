'use client';

import { useEffect, RefObject } from 'react';
import { PlayerSubtitleTrack } from '../types/player.types';
import { ActivePanel } from './usePlayerState';

interface UsePlayerHotkeysProps {
  containerRef: RefObject<HTMLElement | null>;
  duration: number;
  volume: number;
  currentSubtitle: string | number | null;
  subtitles: PlayerSubtitleTrack[];
  activePanel: ActivePanel;
  setActivePanel: (v: ActivePanel) => void;
  togglePlay: () => void;
  seekTo: (seconds: number) => void;
  seekRelative: (delta: number) => void;
  setVolume: (val: number) => void;
  toggleMute: () => void;
  toggleFullscreen: () => void;
  togglePiP: () => void;
  selectSubtitle: (id: string | number | null) => void;
  onResetIdleTimer: () => void;
}

export function usePlayerHotkeys({
  containerRef,
  duration,
  volume,
  currentSubtitle,
  subtitles,
  activePanel,
  setActivePanel,
  togglePlay,
  seekTo,
  seekRelative,
  setVolume,
  toggleMute,
  toggleFullscreen,
  togglePiP,
  selectSubtitle,
  onResetIdleTimer,
}: UsePlayerHotkeysProps) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (target && !container.contains(target) && document.activeElement !== container) {
        return;
      }

      const isInteractiveTarget =
        target &&
        (target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.getAttribute('role') === 'button');

      onResetIdleTimer();

      if (e.code.startsWith('Digit') && duration > 0) {
        const digit = Number(e.code.slice(5));
        if (!Number.isNaN(digit) && digit >= 0 && digit <= 9) {
          e.preventDefault();
          seekTo((digit / 10) * duration);
          return;
        }
      }

      switch (e.code) {
        case 'Space':
          if (isInteractiveTarget) return;
          e.preventDefault();
          togglePlay();
          break;
        case 'KeyK':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
        case 'KeyJ':
          e.preventDefault();
          seekRelative(-10);
          break;
        case 'ArrowRight':
        case 'KeyL':
          e.preventDefault();
          seekRelative(10);
          break;
        case 'Home':
          if (duration > 0) {
            e.preventDefault();
            seekTo(0);
          }
          break;
        case 'End':
          if (duration > 0) {
            e.preventDefault();
            seekTo(duration);
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          setVolume(Math.min(1, volume + 0.05));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setVolume(Math.max(0, volume - 0.05));
          break;
        case 'KeyM':
          e.preventDefault();
          toggleMute();
          break;
        case 'KeyF':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'KeyP':
          e.preventDefault();
          togglePiP();
          break;
        case 'KeyC':
          e.preventDefault();
          if (currentSubtitle !== null) {
            selectSubtitle(null);
          } else if (subtitles.length > 0) {
            selectSubtitle(subtitles[0].id);
          }
          break;
        case 'Escape':
          if (activePanel !== null) {
            e.preventDefault();
            setActivePanel(null);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    containerRef,
    duration,
    volume,
    currentSubtitle,
    subtitles,
    activePanel,
    setActivePanel,
    togglePlay,
    seekTo,
    seekRelative,
    setVolume,
    toggleMute,
    toggleFullscreen,
    togglePiP,
    selectSubtitle,
    onResetIdleTimer,
  ]);
}
