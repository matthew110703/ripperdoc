'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronDown, Play, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@ripperdoc-chrome77/utils';
import { PlayerEpisode, PlayerSeason } from '../types/player.types';
import { PlayerSidePanel } from './PlayerSidePanel';

interface EpisodeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentSeasonNumber: number;
  currentEpisodeNumber: number;
  seasons?: PlayerSeason[];
  episodes?: PlayerEpisode[];
  isLoadingEpisodes?: boolean;
  onSelectEpisode: (seasonNumber: number, episodeNumber: number) => void;
  onSeasonChange?: (seasonNumber: number) => void;
}

const snappySpring = { type: 'spring' as const, stiffness: 400, damping: 30, mass: 0.8 };

export const EpisodeDrawer: React.FC<EpisodeDrawerProps> = ({
  isOpen,
  onClose,
  currentSeasonNumber,
  currentEpisodeNumber,
  seasons = [],
  episodes = [],
  isLoadingEpisodes = false,
  onSelectEpisode,
  onSeasonChange,
}) => {
  const [selectedSeason, setSelectedSeason] = useState(currentSeasonNumber);
  const [isSeasonDropdownOpen, setIsSeasonDropdownOpen] = useState(false);
  const currentEpisodeRef = useRef<HTMLButtonElement | null>(null);

  // Auto-scroll to the currently playing episode when panel opens
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      currentEpisodeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 300);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isSeasonDropdownOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsSeasonDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isSeasonDropdownOpen]);

  const filteredEpisodes = useMemo(
    () => episodes.filter((ep) => ep.seasonNumber === selectedSeason),
    [episodes, selectedSeason]
  );

  const currentSeasonData = seasons.find((s) => s.seasonNumber === selectedSeason);

  const handleSeasonPick = (seasonNumber: number) => {
    setSelectedSeason(seasonNumber);
    setIsSeasonDropdownOpen(false);
    onSeasonChange?.(seasonNumber);
  };

  return (
    <PlayerSidePanel isOpen={isOpen} onClose={onClose} title="Episodes">
      <div className="px-4 py-3 border-b border-white/15">
        {seasons.length > 1 ? (
          <div className="relative">
            <button
              type="button"
              aria-expanded={isSeasonDropdownOpen}
              aria-haspopup="listbox"
              onClick={() => setIsSeasonDropdownOpen(!isSeasonDropdownOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-semibold w-full justify-between transition-colors"
            >
              <span>{currentSeasonData?.name || `Season ${selectedSeason}`}</span>
              <motion.div
                animate={{ rotate: isSeasonDropdownOpen ? 180 : 0 }}
                transition={snappySpring}
              >
                <ChevronDown className="w-4 h-4 opacity-80" />
              </motion.div>
            </button>
            <AnimatePresence>
              {isSeasonDropdownOpen && (
                <motion.div
                  role="listbox"
                  initial={{ opacity: 0, y: -6, scaleY: 0.9 }}
                  animate={{ opacity: 1, y: 0, scaleY: 1 }}
                  exit={{ opacity: 0, y: -6, scaleY: 0.9 }}
                  transition={snappySpring}
                  style={{ originY: 0 }}
                  className="absolute top-full left-0 right-0 mt-1 rounded-xl bg-[#151924] text-white border border-white/15 shadow-2xl z-50 py-1 max-h-48 overflow-y-auto no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                >
                  {seasons.map((s) => (
                    <button
                      key={s.seasonNumber}
                      type="button"
                      role="option"
                      aria-selected={s.seasonNumber === selectedSeason}
                      onClick={() => handleSeasonPick(s.seasonNumber)}
                      className={cn(
                        'w-full flex items-center justify-between px-3.5 py-2 text-xs text-left font-medium transition-colors',
                        s.seasonNumber === selectedSeason
                          ? 'bg-[#b0c6ff]/20 text-[#b0c6ff]'
                          : 'text-white hover:bg-white/10'
                      )}
                    >
                      <span>{s.name || `Season ${s.seasonNumber}`}</span>
                      {s.seasonNumber === selectedSeason && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <p className="text-xs font-semibold text-white/75">
            {currentSeasonData?.name || `Season ${selectedSeason}`}
          </p>
        )}
      </div>

      <div className="px-3 py-3 space-y-2.5">
        {isLoadingEpisodes ? (
          <div className="flex flex-col items-center justify-center py-16 gap-2 text-white/60">
            <Loader2 className="w-8 h-8 animate-spin text-[#b0c6ff]" />
            <span className="text-xs">Loading episodes…</span>
          </div>
        ) : filteredEpisodes.length === 0 ? (
          <div className="py-12 text-center text-xs text-white/60">No episodes in this season.</div>
        ) : (
          filteredEpisodes.map((ep) => {
            const isCurrent =
              ep.seasonNumber === currentSeasonNumber &&
              ep.episodeNumber === currentEpisodeNumber;

            const stillUrl = ep.stillPath
              ? ep.stillPath.startsWith('http')
                ? ep.stillPath
                : `https://image.tmdb.org/t/p/w500${ep.stillPath}`
              : null;

            return (
              <button
                type="button"
                key={ep.id}
                ref={isCurrent ? currentEpisodeRef : undefined}
                data-current={isCurrent ? 'true' : undefined}
                onClick={() => onSelectEpisode(ep.seasonNumber, ep.episodeNumber)}
                className={cn(
                  'w-full flex gap-3 p-2.5 rounded-xl text-left text-white transition-all border',
                  isCurrent
                    ? 'bg-white/15 border-[#b0c6ff] ring-1 ring-[#b0c6ff]/40'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                )}
              >
                {/* Episode thumbnail */}
                <div className="relative w-28 aspect-video rounded-lg overflow-hidden flex-shrink-0 bg-[#151924]">
                  {stillUrl ? (
                    <img
                      src={stillUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="w-5 h-5 text-white/40" />
                    </div>
                  )}
                  {/* Progress bar overlay on thumbnail */}
                  {ep.progressPercent != null && ep.progressPercent > 0 && (
                    <div className="absolute bottom-0 inset-x-0 h-[3px] bg-white/20">
                      <div
                        className="h-full bg-[var(--rd-color-primary,#b0c6ff)] rounded-full"
                        style={{ width: `${Math.min(100, ep.progressPercent)}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Episode metadata */}
                <div className="flex-1 min-w-0 py-0.5">
                  <p className="text-sm font-bold truncate">
                    {ep.episodeNumber}. {ep.title}
                  </p>
                  <p className="text-[10px] text-white/55 mt-0.5 flex items-center gap-2">
                    {ep.durationMinutes ? <span>{ep.durationMinutes}m</span> : null}
                    {isCurrent && (
                      <span className="text-[var(--rd-color-primary,#b0c6ff)] font-semibold">
                        Now playing
                      </span>
                    )}
                  </p>
                  {ep.overview && (
                    <p className="text-[11px] text-white/65 line-clamp-2 mt-1">{ep.overview}</p>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </PlayerSidePanel>
  );
};
