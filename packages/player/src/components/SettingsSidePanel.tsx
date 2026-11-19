'use client';

import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  Gauge,
  Keyboard,
  MonitorPlay,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';
import { PlayerSidePanel } from './PlayerSidePanel';
import { PlayerQualityLevel, SubtitleStylePreferences } from '../types/player.types';

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export const DEFAULT_SUBTITLE_STYLE: SubtitleStylePreferences = {
  fontSize: 'md',
  background: 'dim',
  color: 'white',
};

const FONT_SIZE_OPTIONS: Array<{ id: SubtitleStylePreferences['fontSize']; label: string; previewPx: string }> = [
  { id: 'sm', label: 'Small', previewPx: '12px' },
  { id: 'md', label: 'Normal', previewPx: '14px' },
  { id: 'lg', label: 'Large', previewPx: '16px' },
  { id: 'xl', label: 'XL', previewPx: '18px' },
];

const BACKDROP_OPTIONS: Array<{ id: SubtitleStylePreferences['background']; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'shadow', label: 'Shadow' },
  { id: 'dim', label: 'Dim' },
  { id: 'solid', label: 'Solid' },
];

const COLOR_OPTIONS: Array<{ id: SubtitleStylePreferences['color']; label: string; hex: string }> = [
  { id: 'white', label: 'White', hex: '#ffffff' },
  { id: 'yellow', label: 'Yellow', hex: '#facc15' },
  { id: 'cyan', label: 'Cyan', hex: '#22d3ee' },
];

const SHORTCUTS = [
  { key: 'Space', desc: 'Play / Pause' },
  { key: '← / →', desc: 'Seek ±10s' },
  { key: '↑ / ↓', desc: 'Volume' },
  { key: 'M', desc: 'Mute' },
  { key: 'F', desc: 'Fullscreen' },
  { key: 'C', desc: 'Subtitles' },
  { key: 'P', desc: 'Picture-in-Pic' },
  { key: '0–9', desc: 'Jump 0–90%' },
];

function getQualityBadge(q: PlayerQualityLevel): string {
  if (q.id === -1) return 'AUTO';
  const h = q.height ?? 0;
  if (h >= 2160) return '4K UHD';
  if (h >= 1440) return 'QHD';
  if (h >= 1080) return 'FHD';
  if (h >= 720) return 'HD';
  if (h > 0) return 'SD';
  return 'STREAM';
}

function formatBitrate(bitrate?: number): string | null {
  if (!bitrate || bitrate <= 0) return null;
  const mbps = bitrate / 1_000_000;
  return mbps >= 1 ? `${mbps.toFixed(1)} Mbps` : `${Math.round(bitrate / 1000)} Kbps`;
}

interface SettingsSidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  playbackSpeed: number;
  currentQuality: number;
  qualities: PlayerQualityLevel[];
  onSelectSpeed: (speed: number) => void;
  onSelectQuality: (qualityId: number) => void;
  subtitleStyle?: SubtitleStylePreferences;
  onSubtitleStyleChange?: (next: SubtitleStylePreferences) => void;
  activeSubtitleLabel?: string | null;
}

export const SettingsSidePanel: React.FC<SettingsSidePanelProps> = ({
  isOpen,
  onClose,
  playbackSpeed,
  currentQuality,
  qualities,
  onSelectSpeed,
  onSelectQuality,
  subtitleStyle = DEFAULT_SUBTITLE_STYLE,
  onSubtitleStyleChange,
  activeSubtitleLabel,
}) => {
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const activeQuality = qualities.find((q) => q.id === currentQuality) || qualities[0];
  const qualitySummary = activeQuality ? activeQuality.label.replace(' (Best)', '') : 'Auto';
  const ccSummary = activeSubtitleLabel ? activeSubtitleLabel : 'CC Off';
  const panelSubtitle = `${playbackSpeed === 1 ? '1×' : `${playbackSpeed}×`} · ${qualitySummary} · ${ccSummary}`;

  const isCustomSubStyle =
    subtitleStyle.fontSize !== DEFAULT_SUBTITLE_STYLE.fontSize ||
    subtitleStyle.background !== DEFAULT_SUBTITLE_STYLE.background ||
    subtitleStyle.color !== DEFAULT_SUBTITLE_STYLE.color;

  const previewColor =
    COLOR_OPTIONS.find((c) => c.id === subtitleStyle.color)?.hex || '#ffffff';
  const previewFontSize =
    FONT_SIZE_OPTIONS.find((f) => f.id === subtitleStyle.fontSize)?.previewPx || '14px';

  const previewBackdropStyle: React.CSSProperties =
    subtitleStyle.background === 'solid'
      ? { backgroundColor: 'rgba(0, 0, 0, 0.92)', padding: '4px 10px', borderRadius: '6px' }
      : subtitleStyle.background === 'dim'
        ? { backgroundColor: 'rgba(0, 0, 0, 0.62)', padding: '4px 10px', borderRadius: '6px' }
        : subtitleStyle.background === 'shadow'
          ? { textShadow: '0 2px 6px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)' }
          : {};

  return (
    <PlayerSidePanel
      isOpen={isOpen}
      onClose={onClose}
      title="Playback Settings"
      subtitle={panelSubtitle}
      icon={<SlidersHorizontal className="w-4 h-4" />}
    >
      <div className="p-4 space-y-3.5">
        {/* Card 1: Playback Speed */}
        <section className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-[#b0c6ff]" />
              <h5 className="text-xs font-bold uppercase tracking-wider text-white/80">
                Playback Speed
              </h5>
            </div>
            {playbackSpeed !== 1 && (
              <button
                type="button"
                onClick={() => onSelectSpeed(1)}
                className="text-[11px] font-semibold text-[#b0c6ff] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {SPEED_OPTIONS.map((speed) => {
              const active = playbackSpeed === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  onClick={() => onSelectSpeed(speed)}
                  className={cn(
                    'py-2 px-2 rounded-xl text-xs font-semibold transition-all border cursor-pointer',
                    active
                      ? 'bg-[#b0c6ff]/20 border-[#b0c6ff]/60 text-[#b0c6ff] shadow-sm'
                      : 'bg-white/[0.04] border-white/[0.06] text-white/80 hover:bg-white/10 hover:text-white'
                  )}
                >
                  {speed === 1 ? '1× Normal' : `${speed}×`}
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 2: Video Quality */}
        <section className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MonitorPlay className="w-4 h-4 text-[#b0c6ff]" />
              <h5 className="text-xs font-bold uppercase tracking-wider text-white/80">
                Video Quality
              </h5>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#b0c6ff]/15 border border-[#b0c6ff]/30 text-[10px] font-mono font-bold text-[#b0c6ff]">
              {qualitySummary}
            </span>
          </div>

          {qualities.length > 1 ? (
            <div className="space-y-1.5">
              {qualities.map((q) => {
                const active = currentQuality === q.id;
                const badge = getQualityBadge(q);
                const bitrateText = formatBitrate(q.bitrate);

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onSelectQuality(q.id)}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs transition-all border cursor-pointer',
                      active
                        ? 'bg-[#b0c6ff]/18 border-[#b0c6ff]/50 text-[#b0c6ff] font-bold'
                        : 'bg-white/[0.03] border-white/[0.05] text-white/85 hover:bg-white/[0.08]'
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn(
                          'px-1.5 py-0.5 rounded text-[10px] font-mono font-bold shrink-0',
                          active
                            ? 'bg-[#b0c6ff] text-[#002d6e]'
                            : 'bg-white/10 text-white/75'
                        )}
                      >
                        {badge}
                      </span>
                      <span className="truncate">{q.label}</span>
                      {bitrateText && (
                        <span className="text-[10px] font-mono text-white/45 shrink-0">
                          {bitrateText}
                        </span>
                      )}
                    </div>
                    {active && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#b0c6ff]/15 border border-[#b0c6ff]/40 text-xs">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-[#b0c6ff] text-[#002d6e] text-[10px] font-mono font-bold">
                  AUTO
                </span>
                <span className="font-semibold text-white">Adaptive Direct Stream</span>
              </div>
              <Check className="w-4 h-4 text-[#b0c6ff]" />
            </div>
          )}
        </section>

        {/* Card 3: Subtitle Appearance */}
        {onSubtitleStyleChange && (
          <section className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-[#b0c6ff]" />
                <h5 className="text-xs font-bold uppercase tracking-wider text-white/80">
                  Caption Style
                </h5>
              </div>
              {isCustomSubStyle && (
                <button
                  type="button"
                  onClick={() => onSubtitleStyleChange(DEFAULT_SUBTITLE_STYLE)}
                  className="text-[11px] font-semibold text-[#b0c6ff] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Live Caption Preview Box */}
            <div className="rounded-xl bg-gradient-to-b from-[#171d2c] to-[#0d111a] border border-white/10 px-3 py-3.5 flex items-center justify-center text-center min-h-[58px]">
              <span
                style={{
                  color: previewColor,
                  fontSize: previewFontSize,
                  ...previewBackdropStyle,
                }}
                className="font-semibold leading-snug transition-all"
              >
                Time bends for those who dare.
              </span>
            </div>

            {/* Size */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-white/60">Text Size</span>
              <div className="grid grid-cols-4 gap-1.5">
                {FONT_SIZE_OPTIONS.map((opt) => {
                  const active = subtitleStyle.fontSize === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onSubtitleStyleChange({ ...subtitleStyle, fontSize: opt.id })
                      }
                      className={cn(
                        'py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer',
                        active
                          ? 'bg-[#b0c6ff]/20 border-[#b0c6ff]/60 text-[#b0c6ff]'
                          : 'bg-white/[0.04] border-white/[0.06] text-white/75 hover:bg-white/10 hover:text-white'
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Backdrop */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-medium text-white/60">Backdrop</span>
              <div className="grid grid-cols-4 gap-1.5">
                {BACKDROP_OPTIONS.map((opt) => {
                  const active = subtitleStyle.background === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onSubtitleStyleChange({ ...subtitleStyle, background: opt.id })
                      }
                      className={cn(
                        'py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer',
                        active
                          ? 'bg-[#b0c6ff]/20 border-[#b0c6ff]/60 text-[#b0c6ff]'
                          : 'bg-white/[0.04] border-white/[0.06] text-white/75 hover:bg-white/10 hover:text-white'
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Swatches */}
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[11px] font-medium text-white/60">Caption Color</span>
              <div className="flex items-center gap-2">
                {COLOR_OPTIONS.map((opt) => {
                  const active = subtitleStyle.color === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-label={`Caption color ${opt.label}`}
                      aria-pressed={active}
                      onClick={() =>
                        onSubtitleStyleChange({ ...subtitleStyle, color: opt.id })
                      }
                      style={{ backgroundColor: opt.hex }}
                      className={cn(
                        'w-6 h-6 rounded-full transition-transform cursor-pointer border-2',
                        active
                          ? 'border-[#b0c6ff] scale-110 ring-2 ring-[#b0c6ff]/40'
                          : 'border-white/30 opacity-80 hover:opacity-100'
                      )}
                    />
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Card 4: Keyboard Shortcuts (Collapsible) */}
        <section className="bg-white/[0.04] border border-white/[0.08] rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShortcutsOpen((prev) => !prev)}
            aria-expanded={shortcutsOpen}
            className="w-full flex items-center justify-between p-3.5 text-left hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-[#b0c6ff]" />
              <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                Keyboard Shortcuts
              </span>
            </div>
            <ChevronDown
              className={cn(
                'w-4 h-4 text-white/60 transition-transform duration-200',
                shortcutsOpen && 'rotate-180'
              )}
            />
          </button>

          {shortcutsOpen && (
            <div className="px-3.5 pb-3.5 pt-1 grid grid-cols-2 gap-2 border-t border-white/[0.06]">
              {SHORTCUTS.map((s) => (
                <div
                  key={s.key}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03] text-[11px]"
                >
                  <span className="text-white/65 truncate">{s.desc}</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 font-mono text-[10px] font-bold text-white shrink-0">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </PlayerSidePanel>
  );
};
