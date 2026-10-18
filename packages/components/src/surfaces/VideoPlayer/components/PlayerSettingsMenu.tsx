import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';
import { QualityOption, SubtitleOption } from '../VideoPlayer.types';
import { ActiveMenuType } from '../hooks/usePlayerControls';

export interface PlayerSettingsMenuProps {
  activeMenu: ActiveMenuType;
  onCloseMenu: () => void;
  // Subtitles
  subtitles: SubtitleOption[];
  currentSubtitle: number;
  onSelectSubtitle: (id: number) => void;
  // Quality
  qualities: QualityOption[];
  currentQuality: number;
  onSelectQuality: (id: number) => void;
  // Speed
  playbackSpeed: number;
  onSelectSpeed: (speed: number) => void;
}

export const PlayerSettingsMenu: React.FC<PlayerSettingsMenuProps> = ({
  activeMenu,
  onCloseMenu,
  subtitles,
  currentSubtitle,
  onSelectSubtitle,
  qualities,
  currentQuality,
  onSelectQuality,
  playbackSpeed,
  onSelectSpeed,
}) => {
  if (activeMenu === 'none') return null;

  return (
    <>
      {/* Click Outside Dismiss Layer */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          onCloseMenu();
        }}
        className="absolute inset-0 z-40 cursor-default"
      />

      {/* Popovers Layer */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-14 right-4 sm:right-8 md:right-12 z-50 select-none animate-in fade-in slide-in-from-bottom-2 duration-150"
      >
        {/* 1. Subtitles Menu */}
        {activeMenu === 'subtitles' && (
          <div className="w-48 max-h-60 overflow-y-auto rounded-2xl bg-neutral-900/95 backdrop-blur-xl border border-white/20 p-2 shadow-2xl space-y-1 text-xs">
            <p className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 border-b border-white/10 mb-1">
              Subtitles & Audio
            </p>
            {subtitles.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  onSelectSubtitle(sub.id);
                  onCloseMenu();
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors font-medium',
                  currentSubtitle === sub.id
                    ? 'bg-[var(--rd-color-primary-container,#558dff)] text-white shadow-md'
                    : 'hover:bg-white/15 text-white/90'
                )}
              >
                <span className="truncate">{sub.label}</span>
                {currentSubtitle === sub.id && <Check className="w-3.5 h-3.5 shrink-0 ml-1.5" />}
              </button>
            ))}
          </div>
        )}

        {/* 2. Quality Menu */}
        {activeMenu === 'quality' && (
          <div className="w-40 max-h-60 overflow-y-auto rounded-2xl bg-neutral-900/95 backdrop-blur-xl border border-white/20 p-2 shadow-2xl space-y-1 text-xs font-mono">
            <p className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 border-b border-white/10 mb-1">
              Resolution
            </p>
            {qualities.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  onSelectQuality(q.id);
                  onCloseMenu();
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors font-medium',
                  currentQuality === q.id
                    ? 'bg-[var(--rd-color-primary-container,#558dff)] text-white shadow-md'
                    : 'hover:bg-white/15 text-white/90'
                )}
              >
                <span>{q.label}</span>
                {currentQuality === q.id && <Check className="w-3.5 h-3.5 shrink-0 ml-1.5" />}
              </button>
            ))}
          </div>
        )}

        {/* 3. Speed Menu */}
        {activeMenu === 'speed' && (
          <div className="w-36 rounded-2xl bg-neutral-900/95 backdrop-blur-xl border border-white/20 p-2 shadow-2xl space-y-1 text-xs font-mono">
            <p className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-white/50 border-b border-white/10 mb-1">
              Playback Speed
            </p>
            {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onSelectSpeed(s);
                  onCloseMenu();
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors font-medium',
                  playbackSpeed === s
                    ? 'bg-[var(--rd-color-primary-container,#558dff)] text-white shadow-md'
                    : 'hover:bg-white/15 text-white/90'
                )}
              >
                <span>{s}x</span>
                {playbackSpeed === s && <Check className="w-3.5 h-3.5 shrink-0 ml-1.5" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
