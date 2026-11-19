'use client';

import { useState } from 'react';
import { ActiveOverlay, PlayerQualityLevel, PlayerSubtitleTrack } from '../types/player.types';

export type ActivePanel = 'episodes' | 'subtitles' | 'settings' | null;

function mapInitialOverlay(overlay?: ActiveOverlay): ActivePanel {
  if (overlay === 'episodes' || overlay === 'subtitles' || overlay === 'settings') {
    return overlay;
  }
  return null;
}

export function usePlayerState(
  initialSubtitles: PlayerSubtitleTrack[] = [],
  initialError: string | null = null,
  initialOverlay?: ActiveOverlay
) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [qualities, setQualities] = useState<PlayerQualityLevel[]>([]);
  const [currentQuality, setCurrentQuality] = useState(-1);
  const [subtitles, setSubtitles] = useState<PlayerSubtitleTrack[]>(initialSubtitles);
  const [currentSubtitle, setCurrentSubtitle] = useState<string | number | null>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>(() => mapInitialOverlay(initialOverlay));
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPiP, setIsPiP] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  return {
    isPlaying, setIsPlaying,
    isBuffering, setIsBuffering,
    currentTime, setCurrentTime,
    duration, setDuration,
    bufferedEnd, setBufferedEnd,
    volume, setVolume,
    isMuted, setIsMuted,
    playbackSpeed, setPlaybackSpeed,
    qualities, setQualities,
    currentQuality, setCurrentQuality,
    subtitles, setSubtitles,
    currentSubtitle, setCurrentSubtitle,
    activePanel, setActivePanel,
    showControls, setShowControls,
    isFullscreen, setIsFullscreen,
    isPiP, setIsPiP,
    error, setError,
  };
}
