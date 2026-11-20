'use client';

import React, { useCallback, useRef, useState, useEffect, useId, useMemo, useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EMPTY_EPISODES, EMPTY_SEASONS, EMPTY_SUBTITLES } from '../constants';
import { cn } from '@ripperdoc-chrome77/utils';
import { NetwatchPlayerProps, SubtitleStylePreferences } from '../types/player.types';
import { usePlayerState } from '../hooks/usePlayerState';
import { useHlsEngine } from '../hooks/useHlsEngine';
import { usePlayerHotkeys } from '../hooks/usePlayerHotkeys';
import { usePlayerGestures } from '../hooks/usePlayerGestures';
import { HeaderBar } from './HeaderBar';
import { CenterControls } from './CenterControls';
import { ControlsTray } from './ControlsTray';
import { EpisodeDrawer } from './EpisodeDrawer';
import { SubtitleManagerModal } from './SubtitleManagerModal';
import { SettingsSidePanel, DEFAULT_SUBTITLE_STYLE } from './SettingsSidePanel';
import { PlayerErrorOverlay } from './PlayerErrorOverlay';
import { NextEpisodeBanner } from './NextEpisodeBanner';
import { SkipIntroButton } from './SkipIntroButton';
import { PLAYER_SIDE_PANEL_INSET_RIGHT } from './PlayerSidePanel';
import { formatPlayerTime } from './TimelineScrubber';

const SUBTITLE_STYLE_KEY = 'netwatch_subtitle_style';
const SUBTITLE_STYLE_EVENT = 'netwatch-subtitle-style-change';
let cachedSubStyleRaw: string | null = null;
let cachedSubStyleParsed: SubtitleStylePreferences = DEFAULT_SUBTITLE_STYLE;

function subscribeSubtitleStyle(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(SUBTITLE_STYLE_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(SUBTITLE_STYLE_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

function getSubtitleStyleSnapshot(): SubtitleStylePreferences {
  if (typeof window === 'undefined') return DEFAULT_SUBTITLE_STYLE;
  try {
    const raw = window.localStorage.getItem(SUBTITLE_STYLE_KEY);
    if (raw === cachedSubStyleRaw) return cachedSubStyleParsed;
    cachedSubStyleRaw = raw;
    if (!raw) {
      cachedSubStyleParsed = DEFAULT_SUBTITLE_STYLE;
      return cachedSubStyleParsed;
    }
    const parsed = JSON.parse(raw) as Partial<SubtitleStylePreferences>;
    cachedSubStyleParsed = {
      fontSize:
        parsed.fontSize === 'sm' ||
        parsed.fontSize === 'md' ||
        parsed.fontSize === 'lg' ||
        parsed.fontSize === 'xl'
          ? parsed.fontSize
          : DEFAULT_SUBTITLE_STYLE.fontSize,
      background:
        parsed.background === 'none' ||
        parsed.background === 'shadow' ||
        parsed.background === 'dim' ||
        parsed.background === 'solid'
          ? parsed.background
          : DEFAULT_SUBTITLE_STYLE.background,
      color:
        parsed.color === 'white' || parsed.color === 'yellow' || parsed.color === 'cyan'
          ? parsed.color
          : DEFAULT_SUBTITLE_STYLE.color,
    };
    return cachedSubStyleParsed;
  } catch {
    return DEFAULT_SUBTITLE_STYLE;
  }
}

function getServerSubtitleStyleSnapshot(): SubtitleStylePreferences {
  return DEFAULT_SUBTITLE_STYLE;
}

function buildCueStyleRule(scopeId: string, style: SubtitleStylePreferences): string {
  const fontMap: Record<SubtitleStylePreferences['fontSize'], string> = {
    sm: '0.9rem',
    md: '1.15rem',
    lg: '1.45rem',
    xl: '1.8rem',
  };
  const colorMap: Record<SubtitleStylePreferences['color'], string> = {
    white: '#ffffff',
    yellow: '#facc15',
    cyan: '#22d3ee',
  };
  const bgMap: Record<SubtitleStylePreferences['background'], string> = {
    none: 'background-color: transparent; text-shadow: none;',
    shadow:
      'background-color: transparent; text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95), 0 0 2px rgba(0, 0, 0, 0.9);',
    dim: 'background-color: rgba(0, 0, 0, 0.65); text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);',
    solid: 'background-color: rgba(0, 0, 0, 0.92); text-shadow: none;',
  };
  return `video[data-netwatch-player-id="${scopeId}"]::cue { font-size: ${fontMap[style.fontSize]}; color: ${colorMap[style.color]}; ${bgMap[style.background]} }`;
}

export const NetwatchPlayer: React.FC<NetwatchPlayerProps> = ({
  src,
  title,
  subtitle,
  overview,
  poster,
  mediaType = 'movie',
  tmdbId,
  season = 1,
  episode = 1,
  seasons = EMPTY_SEASONS,
  episodes = EMPTY_EPISODES,
  initialSubtitles = EMPTY_SUBTITLES,
  onSelectEpisode,
  onSeasonChange,
  episodesLoading = false,
  onBack,
  autoPlay = true,
  startTime = 0,
  onTimeUpdate,
  onEnded,
  onError,
  className,
  variant = 'inline',
  badges,
  showMetadata = true,
  initialOverlay = 'none',
  previewMode = false,
  previewDuration = 7200,
  previewCurrentTime = 0,
  initialError = null,
  onSearchSubtitles,
  skipIntro,
  chapters,
  initialPlaybackPrefs,
  onPlaybackPrefsChange,
}) => {
  const ps = usePlayerState(initialSubtitles, initialError, initialOverlay);
  const rawScopeId = useId();
  const cueScopeId = useMemo(
    () => `nw-${rawScopeId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawScopeId]
  );
  const subtitleStyle = useSyncExternalStore(
    subscribeSubtitleStyle,
    getSubtitleStyleSnapshot,
    getServerSubtitleStyleSnapshot
  );

  const handleSubtitleStyleChange = useCallback((next: SubtitleStylePreferences) => {
    try {
      window.localStorage.setItem(SUBTITLE_STYLE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write failures in private/restricted contexts
    }
    window.dispatchEvent(new Event(SUBTITLE_STYLE_EVENT));
  }, []);

  const cueStyleRule = useMemo(
    () => buildCueStyleRule(cueScopeId, subtitleStyle),
    [cueScopeId, subtitleStyle]
  );

  const activeSubtitleLabel = useMemo(() => {
    if (ps.currentSubtitle === null) return null;
    return (
      ps.subtitles.find(
        (s) => s.id === ps.currentSubtitle || s.label === ps.currentSubtitle
      )?.label || null
    );
  }, [ps.subtitles, ps.currentSubtitle]);

  const episodeKey = `${season}-${episode}`;
  const [dismissedEpisodeKey, setDismissedEpisodeKey] = useState<string | null>(null);
  const nextEpisodeDismissed = dismissedEpisodeKey === episodeKey;

  const streamKey = `${src ?? ''}-${season}-${episode}`;
  const [resumeToastKey, setResumeToastKey] = useState<string | null>(null);
  const resumeToastShownForKeyRef = useRef<string | null>(null);
  const showResumeToast = resumeToastKey === streamKey;

  useEffect(() => {
    if (
      !ps.isPlaying ||
      startTime <= 60 ||
      previewMode ||
      resumeToastShownForKeyRef.current === streamKey
    ) {
      return;
    }
    resumeToastShownForKeyRef.current = streamKey;
    const showTimer = setTimeout(() => setResumeToastKey(streamKey), 0);
    const hideTimer = setTimeout(() => setResumeToastKey(null), 3200);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [ps.isPlaying, startTime, previewMode, streamKey]);

  const handleEnded = useCallback(() => {
    const currentEpisodeIndex = episodes.findIndex(
      (e) => e.seasonNumber === season && e.episodeNumber === episode
    );
    const nextEp =
      currentEpisodeIndex !== -1 && currentEpisodeIndex < episodes.length - 1
        ? episodes[currentEpisodeIndex + 1]
        : null;
    if (nextEp && onSelectEpisode && !nextEpisodeDismissed) {
      onSelectEpisode(nextEp.seasonNumber, nextEp.episodeNumber);
    } else if (onEnded) {
      onEnded();
    }
  }, [episodes, season, episode, onSelectEpisode, nextEpisodeDismissed, onEnded]);

  const {
    videoRef,
    containerRef,
    handleTimeUpdate,
    togglePlay,
    seekTo,
    seekRelative,
    setVolume,
    toggleMute,
    setPlaybackSpeed,
    selectQuality,
    selectSubtitle,
    toggleFullscreen,
    togglePiP,
    retryPlayback,
  } = useHlsEngine({
    src,
    autoPlay,
    startTime,
    initialSubtitles,
    subtitles: ps.subtitles,
    currentSubtitle: ps.currentSubtitle,
    previewMode,
    previewDuration,
    previewCurrentTime,
    initialPlaybackPrefs,
    onPlaybackPrefsChange,
    setIsPlaying: ps.setIsPlaying,
    setIsBuffering: ps.setIsBuffering,
    setCurrentTime: ps.setCurrentTime,
    setDuration: ps.setDuration,
    setBufferedEnd: ps.setBufferedEnd,
    setVolumeState: ps.setVolume,
    setIsMuted: ps.setIsMuted,
    setQualities: ps.setQualities,
    setSubtitles: ps.setSubtitles,
    setCurrentSubtitle: ps.setCurrentSubtitle,
    setPlaybackSpeedState: ps.setPlaybackSpeed,
    setCurrentQuality: ps.setCurrentQuality,
    setIsFullscreen: ps.setIsFullscreen,
    setIsPiP: ps.setIsPiP,
    setError: ps.setError,
    onTimeUpdate,
    onEnded: handleEnded,
    onError,
  });

  const { tapRipple, resetIdleTimer, handleTouch } = usePlayerGestures({
    isPlaying: ps.isPlaying,
    activePanel: ps.activePanel,
    showControls: ps.showControls,
    setShowControls: ps.setShowControls,
    seekRelative,
  });

  usePlayerHotkeys({
    containerRef,
    duration: ps.duration,
    volume: ps.volume,
    currentSubtitle: ps.currentSubtitle,
    subtitles: ps.subtitles,
    activePanel: ps.activePanel,
    setActivePanel: ps.setActivePanel,
    togglePlay,
    seekTo,
    seekRelative,
    setVolume,
    toggleMute,
    toggleFullscreen,
    togglePiP,
    selectSubtitle,
    onResetIdleTimer: resetIdleTimer,
  });

  const currentEpisodeIndex = episodes.findIndex(
    (e) => e.seasonNumber === season && e.episodeNumber === episode
  );
  const nextEpisode =
    currentEpisodeIndex !== -1 && currentEpisodeIndex < episodes.length - 1
      ? episodes[currentEpisodeIndex + 1]
      : null;

  const panelOpen = ps.activePanel !== null;
  const controlsVisible =
    ps.showControls || !ps.isPlaying || panelOpen || !!ps.error;

  const isTheater = variant === 'theater';
  const isTv = mediaType === 'tv';
  const showEpisodesUi = isTv && (seasons.length > 0 || episodes.length > 0);

  const remainingSeconds = ps.duration > 0 ? ps.duration - ps.currentTime : Infinity;
  const showNextEpisodeBanner =
    !nextEpisodeDismissed &&
    nextEpisode !== null &&
    ps.duration > 0 &&
    remainingSeconds <= 30 &&
    remainingSeconds > 0;

  // Pointer activity — throttled via rAF and cleaned up on unmount
  const idleMoveRaf = useRef(0);
  useEffect(() => {
    return () => {
      if (idleMoveRaf.current) {
        cancelAnimationFrame(idleMoveRaf.current);
      }
    };
  }, []);

  const handlePointerActivity = useCallback(() => {
    if (previewMode) return;
    if (idleMoveRaf.current) return;
    idleMoveRaf.current = requestAnimationFrame(() => {
      idleMoveRaf.current = 0;
      resetIdleTimer();
    });
  }, [previewMode, resetIdleTimer]);

  // Debounced single-click vs double-click fullscreen so double-click doesn't flash play/pause
  const lastClickTimeRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTouchTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, []);

  const handleClickLayer = useCallback(() => {
    if (Date.now() - lastTouchTimeRef.current < 500) {
      return;
    }
    if (panelOpen) {
      ps.setActivePanel(null);
      return;
    }

    const now = Date.now();
    if (now - lastClickTimeRef.current < 260) {
      lastClickTimeRef.current = 0;
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
        clickTimerRef.current = null;
      }
      void toggleFullscreen();
      return;
    }

    lastClickTimeRef.current = now;
    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null;
      togglePlay();
    }, 220);
  }, [panelOpen, ps.setActivePanel, togglePlay, toggleFullscreen]);

  const handleOverlayTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      lastTouchTimeRef.current = Date.now();
      const result = handleTouch(e, containerRef.current);
      if (result === 'single') {
        if (panelOpen) {
          ps.setActivePanel(null);
        } else if (ps.showControls) {
          ps.setShowControls(false);
        } else {
          resetIdleTimer();
        }
      }
    },
    [handleTouch, containerRef, panelOpen, ps, resetIdleTimer]
  );

  // Scroll-wheel volume control ONLY while in fullscreen (non-passive listener)
  const volumeRef = useRef(ps.volume);
  useEffect(() => {
    volumeRef.current = ps.volume;
  }, [ps.volume]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !ps.isFullscreen || previewMode || panelOpen) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      setVolume(Math.max(0, Math.min(1, volumeRef.current + delta)));
      resetIdleTimer();
    };

    container.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleNativeWheel);
  }, [containerRef, ps.isFullscreen, previewMode, panelOpen, setVolume, resetIdleTimer]);

  return (
    <div
      ref={containerRef}
      data-theme="obsidian"
      tabIndex={0}
      role="region"
      aria-label="Netwatch Player"
      onMouseMove={previewMode ? undefined : handlePointerActivity}
      onFocus={previewMode ? undefined : resetIdleTimer}
      className={cn(
        'group relative w-full aspect-video bg-black text-white select-none font-sans outline-none overflow-hidden focus-visible:ring-2 focus-visible:ring-[var(--rd-color-primary,#b0c6ff)]',
        isTheater
          ? 'rounded-none border-0 shadow-none'
          : 'rounded-2xl shadow-2xl border border-[var(--rd-color-outline-variant,#424654)]/30',
        ps.isFullscreen && 'rounded-none border-0 w-screen h-screen max-h-screen aspect-auto',
        className
      )}
    >
      {/* ── z-0: Video element ── */}
      <style>{cueStyleRule}</style>
      <video
        ref={videoRef}
        data-netwatch-player-id={cueScopeId}
        playsInline
        controls={false}
        controlsList="nodownload"
        crossOrigin={previewMode ? undefined : 'anonymous'}
        onTimeUpdate={previewMode ? undefined : handleTimeUpdate}
        className="absolute inset-0 w-full h-full object-contain"
      >
        {ps.subtitles.map((sub, idx) =>
          sub.url ? (
            <track
              key={sub.id !== undefined ? String(sub.id) : idx}
              id={sub.id !== undefined ? String(sub.id) : String(idx)}
              kind="subtitles"
              src={sub.url}
              srcLang={sub.lang || 'en'}
              label={sub.label}
              default={ps.currentSubtitle === sub.id}
            />
          ) : null
        )}
      </video>

      {poster && (previewMode || (!ps.isPlaying && ps.currentTime === 0)) && (
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 w-full h-full object-cover"
        />
      )}

      {/* ── z-1: Vignette gradient (decorative only) ── */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/50 via-transparent to-black/65"
        aria-hidden
      />

      {/* ── z-10: Gesture & click area ── */}
      {!ps.error && (
        <div
          onClick={handleClickLayer}
          onTouchStart={handleOverlayTouchStart}
          className="absolute inset-0 z-10 cursor-pointer"
          style={panelOpen ? { right: PLAYER_SIDE_PANEL_INSET_RIGHT } : undefined}
          aria-hidden
        />
      )}

      {/* ── Error overlay ── */}
      {ps.error && (
        <PlayerErrorOverlay message={ps.error} onRetry={retryPlayback} />
      )}

      {/* ── Resume toast ── */}
      <AnimatePresence>
        {showResumeToast && (
          <motion.div
            key="resume-toast"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/85 text-white text-xs font-semibold border border-white/20 backdrop-blur-md shadow-lg whitespace-nowrap">
              <span>Resuming from {formatPlayerTime(startTime)}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── z-20: Top bar ── */}
      <HeaderBar
        title={title}
        subtitle={subtitle}
        season={season}
        showEpisodesButton={showEpisodesUi}
        showControls={controlsVisible}
        onBack={onBack}
        onOpenEpisodes={() => ps.setActivePanel('episodes')}
      />

      {/* ── z-20: Center (buffering spinner + paused controls) ── */}
      <CenterControls
        isPlaying={ps.isPlaying}
        isBuffering={ps.isBuffering}
        showControls={controlsVisible && !panelOpen && !ps.error}
        onTogglePlay={togglePlay}
        onSeekRelative={seekRelative}
        tapRipple={tapRipple}
      />

      {/* ── z-25: SkipIntro / NextEpisode banners (mutually exclusive) ── */}
      {skipIntro && !showNextEpisodeBanner && !panelOpen && !ps.error && (
        <SkipIntroButton
          currentTime={ps.currentTime}
          skipIntro={skipIntro}
          onSkip={() => seekTo(skipIntro.end)}
        />
      )}
      {showNextEpisodeBanner && !panelOpen && (
        <NextEpisodeBanner
          nextEpisode={nextEpisode}
          remainingSeconds={remainingSeconds}
          onPlayNext={() => {
            if (nextEpisode && onSelectEpisode) {
              onSelectEpisode(nextEpisode.seasonNumber, nextEpisode.episodeNumber);
            }
          }}
          onDismiss={() => setDismissedEpisodeKey(episodeKey)}
        />
      )}

      {/* ── z-20: Bottom bar ── */}
      <ControlsTray
        isPlaying={ps.isPlaying}
        currentTime={ps.currentTime}
        duration={ps.duration}
        bufferedEnd={ps.bufferedEnd}
        volume={ps.volume}
        isMuted={ps.isMuted}
        isFullscreen={ps.isFullscreen}
        isPiP={ps.isPiP}
        hasEpisodes={showEpisodesUi}
        hasNextEpisode={!!nextEpisode}
        showControls={controlsVisible && !ps.error}
        currentSubtitle={ps.currentSubtitle}
        currentQuality={ps.currentQuality}
        qualities={ps.qualities}
        chapters={chapters}
        title={showMetadata ? title : undefined}
        subtitle={showMetadata ? subtitle : undefined}
        overview={showMetadata ? overview : undefined}
        season={showMetadata ? season : undefined}
        episode={showMetadata ? episode : undefined}
        badges={badges}
        onTogglePlay={togglePlay}
        onSeek={seekTo}
        onSeekRelative={seekRelative}
        onVolumeChange={setVolume}
        onToggleMute={toggleMute}
        onToggleFullscreen={toggleFullscreen}
        onTogglePiP={togglePiP}
        onOpenSubtitles={() => ps.setActivePanel('subtitles')}
        onOpenSettings={() => ps.setActivePanel('settings')}
        onOpenEpisodes={() => ps.setActivePanel('episodes')}
        onNextEpisode={() => {
          if (nextEpisode && onSelectEpisode) {
            onSelectEpisode(nextEpisode.seasonNumber, nextEpisode.episodeNumber);
          }
        }}
      />

      {/* ── z-30: Side panels ── */}
      <EpisodeDrawer
        key={`ep-drawer-${season}`}
        isOpen={ps.activePanel === 'episodes'}
        onClose={() => ps.setActivePanel(null)}
        currentSeasonNumber={season}
        currentEpisodeNumber={episode}
        seasons={seasons}
        episodes={episodes}
        isLoadingEpisodes={episodesLoading}
        onSeasonChange={onSeasonChange}
        onSelectEpisode={(s, e) => {
          onSelectEpisode?.(s, e);
          ps.setActivePanel(null);
        }}
      />

      <SubtitleManagerModal
        isOpen={ps.activePanel === 'subtitles'}
        onClose={() => ps.setActivePanel(null)}
        subtitles={ps.subtitles}
        currentSubtitle={ps.currentSubtitle}
        onSelectSubtitle={selectSubtitle}
        onAddSubtitle={(track) => {
          const existing = ps.subtitles.find(
            (s) =>
              s.id === track.id ||
              (Boolean(track.url) && s.url === track.url) ||
              s.label === track.label
          );
          if (!existing) {
            ps.setSubtitles((prev) => [...prev, track]);
            selectSubtitle(track.id);
          } else {
            selectSubtitle(existing.id);
          }
          ps.setActivePanel(null);
        }}
        onSearchSubtitles={onSearchSubtitles}
        onOpenSettings={() => ps.setActivePanel('settings')}
        tmdbId={tmdbId}
        mediaType={mediaType}
        season={season}
        episode={episode}
      />

      <SettingsSidePanel
        isOpen={ps.activePanel === 'settings'}
        onClose={() => ps.setActivePanel(null)}
        playbackSpeed={ps.playbackSpeed}
        currentQuality={ps.currentQuality}
        qualities={ps.qualities}
        onSelectSpeed={setPlaybackSpeed}
        onSelectQuality={selectQuality}
        subtitleStyle={subtitleStyle}
        onSubtitleStyleChange={handleSubtitleStyleChange}
        activeSubtitleLabel={activeSubtitleLabel}
      />
    </div>
  );
};

/** @deprecated Use `NetwatchPlayer` — removed in a future release */
export const NetflixPlayer = NetwatchPlayer;
