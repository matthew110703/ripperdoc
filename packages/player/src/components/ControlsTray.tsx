'use client';

import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Volume1,
  SkipForward,
  Captions,
  ListVideo,
  Settings,
  Maximize,
  Minimize,
  PictureInPicture2,
} from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';
import { PlayerQualityLevel } from '../types/player.types';
import { TimelineScrubber, formatPlayerTime } from './TimelineScrubber';
import { VolumeSlider } from './VolumeSlider';

interface ControlsTrayProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  bufferedEnd: number;
  volume: number;
  isMuted: boolean;
  isFullscreen: boolean;
  isPiP: boolean;
  hasEpisodes?: boolean;
  hasNextEpisode?: boolean;
  showControls: boolean;
  currentSubtitle?: string | number | null;
  currentQuality?: number;
  qualities?: PlayerQualityLevel[];
  chapters?: { time: number; label: string }[];
  // Metadata for the paused title row (replaces MetadataHud)
  title?: string;
  subtitle?: string;
  overview?: string;
  season?: number;
  episode?: number;
  badges?: string[];
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onSeekRelative: (delta: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onTogglePiP: () => void;
  onOpenSubtitles: () => void;
  onOpenSettings: () => void;
  onOpenEpisodes: () => void;
  onNextEpisode?: () => void;
}

const BTN =
  'flex-shrink-0 rounded-full flex items-center justify-center hover:bg-white/15 hover:scale-105 active:scale-95 transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rd-color-primary,#b0c6ff)]';

export const ControlsTray: React.FC<ControlsTrayProps> = ({
  isPlaying,
  currentTime,
  duration,
  bufferedEnd,
  volume,
  isMuted,
  isFullscreen,
  isPiP,
  hasEpisodes = false,
  hasNextEpisode = false,
  showControls,
  currentSubtitle,
  currentQuality,
  qualities = [],
  chapters,
  title,
  subtitle,
  overview,
  season,
  episode,
  badges = [],
  onTogglePlay,
  onSeek,
  onSeekRelative,
  onVolumeChange,
  onToggleMute,
  onToggleFullscreen,
  onTogglePiP,
  onOpenSubtitles,
  onOpenSettings,
  onOpenEpisodes,
  onNextEpisode,
}) => {
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const subtitlesActive = currentSubtitle !== null && currentSubtitle !== undefined;
  const supportsPiP =
    typeof document !== 'undefined' && Boolean(document.pictureInPictureEnabled);

  const activeQualityLabel = (() => {
    if (!qualities.length || currentQuality === undefined || currentQuality === -1) return null;
    const q = qualities.find((q) => q.id === currentQuality);
    return q?.label ?? null;
  })();

  const showTitleRow = !isPlaying && showControls && !!title;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={cn(
        'absolute bottom-0 inset-x-0 z-20',
        'flex flex-col w-full',
        'transition-all duration-300 motion-reduce:transition-none',
        'bg-gradient-to-t from-black/95 via-black/70 to-transparent',
        showControls
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      )}
    >
      {/* ── Title row — shown ONLY when paused & visible (collapsed otherwise) ── */}
      {showTitleRow && (
        <div className="px-3 sm:px-8 pt-4 pb-2 flex flex-col gap-1">
          {(season != null || badges.length > 0) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {season != null && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white/20 text-white backdrop-blur-sm border border-white/15">
                  S{season}{episode != null ? `:E${episode}` : ''}
                </span>
              )}
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white/20 text-white backdrop-blur-sm border border-white/15"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}

          <h3 className="text-base sm:text-2xl font-bold tracking-tight text-white drop-shadow-lg line-clamp-1">
            {subtitle || title}
          </h3>

          {overview && (
            <p className="hidden sm:block text-xs sm:text-sm text-white/75 leading-relaxed line-clamp-2 max-w-2xl">
              {overview}
            </p>
          )}
        </div>
      )}

      {/* ── Scrubber ── */}
      <div className="px-3 sm:px-8 pb-0.5 sm:pb-1">
        <TimelineScrubber
          currentTime={currentTime}
          duration={duration}
          bufferedEnd={bufferedEnd}
          onSeek={onSeek}
          showPlayhead={showControls}
          chapters={chapters}
        />
      </div>

      {/* ── Controls row (compact on mobile <640px so all icons fit inside 360px) ── */}
      <div className="flex items-center justify-between text-white drop-shadow-md gap-1 sm:gap-2 px-2.5 sm:px-8 pb-3 sm:pb-6 pt-0.5 sm:pt-1">
        {/* Left cluster */}
        <div className="flex items-center gap-0.5 sm:gap-2.5 min-w-0">
          {/* Play / Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            aria-pressed={isPlaying}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            className={cn(BTN, 'w-9 h-9 sm:w-11 sm:h-11')}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
            ) : (
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current translate-x-0.5" />
            )}
          </button>

          {/* -10s / +10s Seek (tablet/desktop) */}
          <button
            type="button"
            onClick={() => onSeekRelative(-10)}
            aria-label="Rewind 10 seconds"
            title="Rewind 10s (J)"
            className={cn(BTN, 'hidden sm:flex w-9 h-9')}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSeekRelative(10)}
            aria-label="Forward 10 seconds"
            title="Forward 10s (L)"
            className={cn(BTN, 'hidden sm:flex w-9 h-9')}
          >
            <RotateCw className="w-4 h-4" />
          </button>

          {/* Next episode */}
          {hasNextEpisode && onNextEpisode && (
            <button
              type="button"
              onClick={onNextEpisode}
              aria-label="Next episode"
              title="Next episode"
              className={cn(BTN, 'w-8 h-8 sm:w-10 sm:h-10')}
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            </button>
          )}

          {/* Volume group (slider hidden on narrow portrait phones) */}
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              aria-pressed={isMuted}
              title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
              className={cn(BTN, 'w-8 h-8 sm:w-10 sm:h-10')}
            >
              <VolumeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <VolumeSlider
              volume={volume}
              isMuted={isMuted}
              onChange={onVolumeChange}
              className="hidden sm:flex"
            />
          </div>

          {/* Time */}
          <span className="text-[11px] sm:text-sm font-medium text-white/90 tabular-nums whitespace-nowrap select-none ml-1">
            {formatPlayerTime(currentTime)}
            <span className="text-white/45 mx-1">/</span>
            {formatPlayerTime(duration)}
          </span>
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-0.5 sm:gap-1.5 flex-shrink-0">
          {/* Subtitles */}
          <div className="relative">
            <button
              type="button"
              onClick={onOpenSubtitles}
              aria-label="Subtitles"
              title="Subtitles (C)"
              className={cn(BTN, 'w-8 h-8 sm:w-10 sm:h-10')}
            >
              <Captions
                className={cn(
                  'w-4 h-4 sm:w-5 sm:h-5 transition-colors',
                  subtitlesActive && 'text-[#b0c6ff]'
                )}
              />
            </button>
            {subtitlesActive && (
              <span
                aria-hidden
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#b0c6ff] pointer-events-none"
              />
            )}
          </div>

          {/* Episodes */}
          {hasEpisodes && (
            <button
              type="button"
              onClick={onOpenEpisodes}
              aria-label="Episodes"
              title="Episodes"
              className={cn(BTN, 'w-8 h-8 sm:w-10 sm:h-10')}
            >
              <ListVideo className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          {/* Settings */}
          <div className="relative">
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              title="Settings"
              className={cn(BTN, 'w-8 h-8 sm:w-10 sm:h-10')}
            >
              <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            {activeQualityLabel && (
              <span
                aria-hidden
                className="hidden sm:block absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-[#b0c6ff] pointer-events-none whitespace-nowrap"
              >
                {activeQualityLabel}
              </span>
            )}
          </div>

          {/* PiP (desktop only when supported) */}
          {supportsPiP && (
            <button
              type="button"
              onClick={onTogglePiP}
              aria-label="Picture in Picture"
              aria-pressed={isPiP}
              title="Picture in Picture (P)"
              className={cn(BTN, 'w-9 h-9 sm:w-10 sm:h-10 hidden sm:flex')}
            >
              <PictureInPicture2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          {/* Fullscreen */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            aria-pressed={isFullscreen}
            title={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
            className={cn(BTN, 'w-8 h-8 sm:w-10 sm:h-10')}
          >
            {isFullscreen ? (
              <Minimize className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
