import React from 'react';
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  Subtitles,
  PictureInPicture,
} from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';
import { IconReplay10, IconForward10 } from './PlayerIcons';
import { formatTime } from '../VideoPlayer.helpers';
import { QualityOption, SubtitleOption } from '../VideoPlayer.types';
import { ActiveMenuType } from '../hooks/usePlayerControls';

export interface PlayerControlsBarProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeekRelative: (seconds: number) => void;
  // Volume
  volume: number;
  isMuted: boolean;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  // Timers
  currentTime: number;
  duration: number;
  // Right Controls
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onTogglePiP: () => void;
  // Menus
  activeMenu: ActiveMenuType;
  onToggleMenu: (menu: ActiveMenuType) => void;
  subtitles: SubtitleOption[];
  currentSubtitle: number;
  qualities: QualityOption[];
  currentQuality: number;
  playbackSpeed: number;
}

export const PlayerControlsBar: React.FC<PlayerControlsBarProps> = ({
  isPlaying,
  onTogglePlay,
  onSeekRelative,
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
  currentTime,
  duration,
  isFullscreen,
  onToggleFullscreen,
  onTogglePiP,
  activeMenu,
  onToggleMenu,
  subtitles,
  currentSubtitle,
  qualities,
  currentQuality,
  playbackSpeed,
}) => {
  return (
    <div className="w-full flex items-center justify-between text-white select-none">
      {/* 1. Left Action Dock */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Play / Pause Button */}
        <button
          type="button"
          onClick={onTogglePlay}
          className="p-2 sm:p-2.5 rounded-full hover:bg-white/20 text-white hover:text-[var(--rd-color-primary,#b0c6ff)] transition-all hover:scale-110 active:scale-95 duration-200 cursor-pointer"
          aria-label={isPlaying ? 'Pause stream' : 'Play stream'}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
          ) : (
            <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
          )}
        </button>

        {/* Rewind 10s */}
        <button
          type="button"
          onClick={() => onSeekRelative(-10)}
          className="p-1.5 sm:p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-all hover:scale-110 active:scale-95 duration-200 cursor-pointer"
          aria-label="Rewind 10 seconds"
          title="Rewind 10s (Left Arrow / J)"
        >
          <IconReplay10 className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* Forward 10s */}
        <button
          type="button"
          onClick={() => onSeekRelative(10)}
          className="p-1.5 sm:p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-all hover:scale-110 active:scale-95 duration-200 cursor-pointer"
          aria-label="Forward 10 seconds"
          title="Forward 10s (Right Arrow / L)"
        >
          <IconForward10 className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* Volume & Hover Slider */}
        <div className="flex items-center group/vol gap-1 ml-0.5 sm:ml-1">
          <button
            type="button"
            onClick={onToggleMute}
            className="p-1.5 sm:p-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-all duration-200 cursor-pointer"
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            title="Mute / Unmute (M)"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-5 h-5 text-red-400" />
            ) : volume < 0.5 ? (
              <Volume1 className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          <div className="w-0 overflow-hidden opacity-0 group-hover/vol:w-20 sm:group-hover/vol:w-24 group-hover/vol:opacity-100 transition-all duration-300 flex items-center pr-2">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-full h-1 bg-white/30 accent-[var(--rd-color-primary,#b0c6ff)] rounded-lg cursor-pointer transition-all hover:h-1.5"
              aria-label="Volume slider"
            />
          </div>
        </div>

        {/* Timestamps */}
        <div className="font-mono text-xs sm:text-sm tabular-nums tracking-wide text-white/75 pl-1 sm:pl-2 select-none flex items-center">
          <span className="text-white font-bold">{formatTime(currentTime)}</span>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-white/60">{formatTime(duration)}</span>
        </div>
      </div>

      {/* 2. Right Action Dock */}
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        {/* Subtitles Button */}
        {subtitles.length > 0 && (
          <button
            type="button"
            onClick={() => onToggleMenu(activeMenu === 'subtitles' ? 'none' : 'subtitles')}
            className={cn(
              'p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/20 transition-all relative cursor-pointer',
              currentSubtitle !== -1 && 'text-[var(--rd-color-primary,#b0c6ff)] bg-white/20',
              activeMenu === 'subtitles' && 'ring-2 ring-[var(--rd-color-primary,#b0c6ff)]/50'
            )}
            aria-label="Subtitles & Captions"
            title="Subtitles (C)"
          >
            <Subtitles className="w-4 h-4 sm:w-5 sm:h-5" />
            {currentSubtitle !== -1 && (
              <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-[var(--rd-color-primary,#b0c6ff)] shadow-[0_0_6px_var(--rd-color-primary,#b0c6ff)]" />
            )}
          </button>
        )}

        {/* Quality Selector Pill */}
        {qualities.length > 0 && (
          <button
            type="button"
            onClick={() => onToggleMenu(activeMenu === 'quality' ? 'none' : 'quality')}
            className={cn(
              'px-2.5 sm:px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-mono font-medium text-white transition-all hover:border-[var(--rd-color-primary,#b0c6ff)]/60 cursor-pointer flex items-center gap-1',
              activeMenu === 'quality' && 'border-[var(--rd-color-primary,#b0c6ff)] bg-white/20'
            )}
            aria-label="Stream Quality"
          >
            <span>
              {currentQuality === -1
                ? 'Auto'
                : qualities.find((q) => q.id === currentQuality)?.label || 'HD'}
            </span>
          </button>
        )}

        {/* Speed Selector Pill */}
        <button
          type="button"
          onClick={() => onToggleMenu(activeMenu === 'speed' ? 'none' : 'speed')}
          className={cn(
            'px-2 sm:px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-mono font-medium text-white transition-all hover:border-[var(--rd-color-primary,#b0c6ff)]/60 cursor-pointer',
            activeMenu === 'speed' && 'border-[var(--rd-color-primary,#b0c6ff)] bg-white/20'
          )}
          aria-label="Playback Speed"
          title="Playback Speed"
        >
          {playbackSpeed}x
        </button>

        {/* Picture-in-Picture */}
        <button
          type="button"
          onClick={onTogglePiP}
          className="p-1.5 sm:p-2 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-all hover:scale-110 active:scale-95 duration-200 cursor-pointer hidden sm:inline-flex"
          aria-label="Picture in Picture"
          title="Picture in Picture"
        >
          <PictureInPicture className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="p-1.5 sm:p-2 rounded-full hover:bg-white/20 text-white hover:text-[var(--rd-color-primary,#b0c6ff)] transition-all hover:scale-110 active:scale-95 duration-200 cursor-pointer"
          aria-label={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
          title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
        >
          {isFullscreen ? (
            <Minimize className="w-5 h-5 sm:w-6 sm:h-6" />
          ) : (
            <Maximize className="w-5 h-5 sm:w-6 sm:h-6" />
          )}
        </button>
      </div>
    </div>
  );
};
