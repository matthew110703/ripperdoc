'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Check,
  FileText,
  Globe,
  Loader2,
  Search,
  SlidersHorizontal,
  Upload,
  WifiOff,
} from 'lucide-react';
import { cn } from '@ripperdoc-chrome77/utils';
import { PlayerSubtitleTrack, SubtitleSearchParams } from '../types/player.types';
import { PlayerSidePanel } from './PlayerSidePanel';

interface SubtitleSearchResult {
  id: string;
  label: string;
  lang: string;
  url: string;
  source?: string;
}

interface SubtitleManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  subtitles: PlayerSubtitleTrack[];
  currentSubtitle: string | number | null;
  onSelectSubtitle: (id: string | number | null) => void;
  onAddSubtitle: (track: PlayerSubtitleTrack) => void;
  onSearchSubtitles?: (params: SubtitleSearchParams) => Promise<PlayerSubtitleTrack[]>;
  onOpenSettings?: () => void;
  tmdbId?: number;
  mediaType?: 'movie' | 'tv';
  season?: number;
  episode?: number;
}

const LANGUAGE_OPTIONS = [
  { code: 'all', label: 'All Languages' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'it', label: 'Italian' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ru', label: 'Russian' },
  { code: 'zh', label: 'Chinese' },
  { code: 'hi', label: 'Hindi' },
  { code: 'ar', label: 'Arabic' },
  { code: 'nl', label: 'Dutch' },
  { code: 'tr', label: 'Turkish' },
];

const INPUT_CLS =
  'w-full px-3 py-2 rounded-xl bg-white/[0.06] border border-white/[0.12] text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-[#b0c6ff] focus:border-[#b0c6ff]/60';

function normalizeLangKey(raw?: string): string {
  if (!raw) return 'other';
  return raw.trim().toLowerCase().split(/[-_]/)[0] || 'other';
}

export const SubtitleManagerModal: React.FC<SubtitleManagerModalProps> = ({
  isOpen,
  onClose,
  subtitles,
  currentSubtitle,
  onSelectSubtitle,
  onAddSubtitle,
  onSearchSubtitles,
  onOpenSettings,
  tmdbId,
  mediaType = 'movie',
  season = 1,
  episode = 1,
}) => {
  const [activeTab, setActiveTab] = useState<'tracks' | 'search' | 'upload'>('tracks');
  const [trackFilter, setTrackFilter] = useState('');
  const [langFilter, setLangFilter] = useState('all');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [isSearching, setIsSearching] = useState(false);
  const [hasAutoSearched, setHasAutoSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<SubtitleSearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const createdBlobUrlsRef = useRef<string[]>([]);
  const searchRequestSeqRef = useRef(0);

  useEffect(() => {
    const urls = createdBlobUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const canSearch = Boolean(onSearchSubtitles);

  const runSearch = async (lang: string, queryText: string) => {
    if (!onSearchSubtitles) return;
    const reqId = ++searchRequestSeqRef.current;
    setIsSearching(true);
    setSearchError(null);
    setHasAutoSearched(true);

    try {
      const tracks = await onSearchSubtitles({
        query: queryText.trim(),
        language: lang,
        tmdbId,
        mediaType,
        season,
        episode,
      });

      if (reqId !== searchRequestSeqRef.current) return;

      const mapped = tracks.map((t, idx) => ({
        id: String(t.id ?? idx),
        label: t.label,
        lang: t.lang,
        url: t.url || '',
        source: t.source,
      }));
      setSearchResults(mapped);
      if (mapped.length === 0) {
        setSearchError('No matching subtitles found for this title and language.');
      }
    } catch (err: unknown) {
      if (reqId !== searchRequestSeqRef.current) return;
      const msg = err instanceof Error ? err.message : 'Unable to query subtitle providers.';
      setSearchError(msg);
    } finally {
      if (reqId === searchRequestSeqRef.current) {
        setIsSearching(false);
      }
    }
  };

  const handleOpenSearchTab = () => {
    setActiveTab('search');
    if (canSearch && !hasAutoSearched) {
      void runSearch(selectedLanguage, searchQuery);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(selectedLanguage, searchQuery);
  };

  const processSubtitleFile = (file: File) => {
    setUploadError(null);
    const lowerName = file.name.toLowerCase();
    const isSrt = lowerName.endsWith('.srt');
    const isVtt = lowerName.endsWith('.vtt');

    if (!isSrt && !isVtt) {
      setUploadError('Please choose a valid .srt or .vtt subtitle file.');
      return;
    }

    const fileName = file.name.replace(/\.[^/.]+$/, '');
    const reader = new FileReader();
    reader.onload = (event) => {
      let content = (event.target?.result as string) || '';
      content = content.replace(/^\uFEFF/, '');
      if (!content.trim()) {
        setUploadError('The selected subtitle file appears to be empty.');
        return;
      }

      if (isSrt) {
        content =
          'WEBVTT\n\n' +
          content
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/(^|\s)(\d):(\d{2}:\d{2}),(\d{3})/gm, '$10$2:$3.$4')
            .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
      }

      const blob = new Blob([content], { type: 'text/vtt' });
      const objectUrl = URL.createObjectURL(blob);
      createdBlobUrlsRef.current.push(objectUrl);

      const customTrack: PlayerSubtitleTrack = {
        id: `custom-${Date.now()}`,
        label: fileName,
        lang: 'custom',
        url: objectUrl,
        isCustom: true,
        source: 'Uploaded',
      };

      onAddSubtitle(customTrack);
    };

    reader.readAsText(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processSubtitleFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processSubtitleFile(file);
  };

  const activeTrack = useMemo(
    () =>
      currentSubtitle !== null
        ? subtitles.find((s) => s.id === currentSubtitle || s.label === currentSubtitle)
        : undefined,
    [subtitles, currentSubtitle]
  );

  const detectedLangCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const track of subtitles) {
      const key = normalizeLangKey(track.lang);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort(([a], [b]) => {
      if (a === 'en') return -1;
      if (b === 'en') return 1;
      return a.localeCompare(b);
    });
  }, [subtitles]);

  const effectiveLangFilter =
    langFilter !== 'all' && !detectedLangCounts.some(([k]) => k === langFilter)
      ? 'all'
      : langFilter;

  const filteredTracks = useMemo(() => {
    const q = trackFilter.trim().toLowerCase();
    return subtitles.filter((track) => {
      if (effectiveLangFilter !== 'all' && normalizeLangKey(track.lang) !== effectiveLangFilter) {
        return false;
      }
      if (!q) return true;
      return (
        track.label.toLowerCase().includes(q) ||
        track.lang.toLowerCase().includes(q) ||
        (track.source || '').toLowerCase().includes(q)
      );
    });
  }, [subtitles, effectiveLangFilter, trackFilter]);

  const existingUrls = useMemo(
    () => new Set(subtitles.map((s) => s.url).filter(Boolean)),
    [subtitles]
  );

  const panelSubtitle = `${subtitles.length} ${subtitles.length === 1 ? 'track' : 'tracks'} · ${
    activeTrack ? activeTrack.label : 'Off'
  }`;

  return (
    <PlayerSidePanel
      isOpen={isOpen}
      onClose={onClose}
      title="Subtitles"
      subtitle={panelSubtitle}
      icon={<Captions className="w-4 h-4" />}
    >
      <div className="flex flex-col min-h-full text-white">
        {/* Segmented Pill Tabs */}
        <div className="px-4 pt-3.5 pb-2.5 flex-shrink-0">
          <div
            role="tablist"
            aria-label="Subtitle options"
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/[0.08]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tracks'}
              onClick={() => setActiveTab('tracks')}
              className={cn(
                'py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer truncate',
                activeTab === 'tracks'
                  ? 'bg-[#b0c6ff] text-[#002d6e] shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/[0.05]'
              )}
            >
              Tracks ({subtitles.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'search'}
              onClick={handleOpenSearchTab}
              disabled={!canSearch}
              title={!canSearch ? 'Subtitle search requires a host connection' : undefined}
              className={cn(
                'py-2 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                activeTab === 'search'
                  ? 'bg-[#b0c6ff] text-[#002d6e] shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/[0.05]',
                !canSearch && 'opacity-40 cursor-not-allowed'
              )}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>Online</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'upload'}
              onClick={() => setActiveTab('upload')}
              className={cn(
                'py-2 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer',
                activeTab === 'upload'
                  ? 'bg-[#b0c6ff] text-[#002d6e] shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/[0.05]'
              )}
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Upload</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 px-4 pb-4 space-y-3">
          {/* TAB 1: Active Tracks */}
          {activeTab === 'tracks' && (
            <div className="space-y-3">
              {/* Subtitles Off Card */}
              <button
                type="button"
                onClick={() => {
                  onSelectSubtitle(null);
                  onClose();
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-medium transition-all cursor-pointer',
                  currentSubtitle === null
                    ? 'bg-[#b0c6ff]/18 border-[#b0c6ff]/60 text-[#b0c6ff] font-bold'
                    : 'bg-white/[0.04] border-white/[0.07] hover:bg-white/[0.08] text-white/90'
                )}
              >
                <span>Subtitles Off</span>
                {currentSubtitle === null && <Check className="w-4 h-4 shrink-0" />}
              </button>

              {/* Search + Language Filter Pills */}
              {subtitles.length > 4 && (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={trackFilter}
                      onChange={(e) => setTrackFilter(e.target.value)}
                      placeholder="Filter loaded tracks…"
                      className={cn(INPUT_CLS, 'pl-8 py-1.5 text-xs')}
                    />
                  </div>

                  {detectedLangCounts.length > 1 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                      <button
                        type="button"
                        onClick={() => setLangFilter('all')}
                        className={cn(
                          'px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-colors cursor-pointer',
                          effectiveLangFilter === 'all'
                            ? 'bg-[#b0c6ff]/20 border-[#b0c6ff]/50 text-[#b0c6ff]'
                            : 'bg-white/[0.04] border-white/[0.08] text-white/65 hover:text-white'
                        )}
                      >
                        All ({subtitles.length})
                      </button>
                      {detectedLangCounts.map(([code, count]) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setLangFilter(code)}
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold uppercase border whitespace-nowrap transition-colors cursor-pointer',
                            effectiveLangFilter === code
                              ? 'bg-[#b0c6ff]/20 border-[#b0c6ff]/50 text-[#b0c6ff]'
                              : 'bg-white/[0.04] border-white/[0.08] text-white/65 hover:text-white'
                          )}
                        >
                          {code} · {count}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Empty State vs Loaded Track List */}
              {subtitles.length === 0 ? (
                <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-6 text-center space-y-3">
                  <Captions className="w-8 h-8 text-[#b0c6ff]/80 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">No embedded tracks yet</p>
                    <p className="text-xs text-white/55">
                      Pull matching subtitles automatically from OpenSubtitles &amp; VidRift or upload your own file.
                    </p>
                  </div>
                  {canSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('search');
                        void runSearch(selectedLanguage, searchQuery);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#b0c6ff] text-[#002d6e] text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Search Online Subtitles</span>
                    </button>
                  )}
                </div>
              ) : filteredTracks.length === 0 ? (
                <p className="text-xs text-white/50 text-center py-6">
                  No tracks match your current filter.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {filteredTracks.map((track) => {
                    const isSelected =
                      currentSubtitle === track.id || currentSubtitle === track.label;
                    const sourceBadge = track.source || (track.isCustom ? 'Uploaded' : 'Direct');

                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          onSelectSubtitle(track.id);
                          onClose();
                        }}
                        className={cn(
                          'w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer',
                          isSelected
                            ? 'bg-[#b0c6ff]/18 border-[#b0c6ff]/60 text-[#b0c6ff]'
                            : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.08] text-white'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase shrink-0',
                              isSelected
                                ? 'bg-[#b0c6ff] text-[#002d6e]'
                                : 'bg-white/10 text-white/75'
                            )}
                          >
                            {track.lang || 'cc'}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold truncate">
                              {track.label}
                            </p>
                            <p className="text-[10px] text-white/45 font-mono truncate">
                              {sourceBadge}
                            </p>
                          </div>
                        </div>
                        {isSelected ? (
                          <Check className="w-4 h-4 shrink-0 text-[#b0c6ff]" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 shrink-0 text-white/30" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] text-xs font-semibold text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#b0c6ff]" />
                  <span>Customize caption appearance →</span>
                </button>
              )}
            </div>
          )}

          {/* TAB 2: Search Online */}
          {activeTab === 'search' &&
            (!canSearch ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-center text-white/55">
                <WifiOff className="w-8 h-8 opacity-50" />
                <p className="text-sm font-semibold text-white">Subtitle search unavailable</p>
                <p className="text-xs leading-relaxed max-w-[240px]">
                  Host integration for online subtitle search was not provided.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <form
                  onSubmit={handleSearchSubmit}
                  className="bg-white/[0.04] border border-white/[0.08] rounded-2xl p-3 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedLanguage}
                      onChange={(e) => {
                        const nextLang = e.target.value;
                        setSelectedLanguage(nextLang);
                        void runSearch(nextLang, searchQuery);
                      }}
                      aria-label="Subtitle language"
                      className={cn(INPUT_CLS, 'bg-[#121723] font-medium cursor-pointer')}
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter release or language…"
                      className={cn(INPUT_CLS, 'flex-1')}
                    />
                    <button
                      type="submit"
                      disabled={isSearching}
                      className="px-3.5 py-2 rounded-xl bg-[#b0c6ff] text-[#002d6e] font-bold text-xs flex items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 shrink-0 cursor-pointer"
                    >
                      {isSearching ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Search className="w-3.5 h-3.5" />
                      )}
                      <span>Search</span>
                    </button>
                  </div>
                </form>

                {!isSearching && searchResults.length > 0 && (
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-white/50">
                      Available Matches
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono font-bold text-[#b0c6ff]">
                      {searchResults.length} found
                    </span>
                  </div>
                )}

                {isSearching && (
                  <div className="space-y-2 animate-pulse">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="h-14 rounded-xl bg-white/[0.05] border border-white/[0.06]"
                      />
                    ))}
                  </div>
                )}

                {!isSearching && searchError && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs text-center">
                    {searchError}
                  </div>
                )}

                {!isSearching && searchResults.length > 0 && (
                  <div className="space-y-1.5">
                    {searchResults.map((res) => {
                      const alreadyLoaded = Boolean(res.url && existingUrls.has(res.url));
                      return (
                        <button
                          key={res.id}
                          type="button"
                          onClick={() => {
                            onAddSubtitle({
                              id: res.id,
                              label: res.label,
                              lang: res.lang,
                              url: res.url,
                              source: res.source || 'OpenSubtitles',
                            });
                          }}
                          className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-left transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono font-bold uppercase text-white/80 shrink-0">
                              {res.lang}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-white truncate">
                                {res.label}
                              </p>
                              <p className="text-[10px] text-white/50 font-mono truncate">
                                {res.source || 'OpenSubtitles'}
                              </p>
                            </div>
                          </div>

                          <span
                            className={cn(
                              'px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0',
                              alreadyLoaded
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : 'bg-[#b0c6ff]/15 text-[#b0c6ff] border border-[#b0c6ff]/30'
                            )}
                          >
                            {alreadyLoaded ? 'Use' : 'Add'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

          {/* TAB 3: Upload File */}
          {activeTab === 'upload' && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingFile(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingFile(false);
              }}
              onDrop={handleDrop}
              className={cn(
                'flex flex-col items-center justify-center p-7 border-2 border-dashed rounded-2xl gap-4 text-center transition-all',
                isDraggingFile
                  ? 'border-[#b0c6ff] bg-[#b0c6ff]/15 scale-[1.01]'
                  : 'border-white/20 bg-white/[0.04]'
              )}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#b0c6ff]/15 border border-[#b0c6ff]/30 flex items-center justify-center text-[#b0c6ff]">
                <Upload className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <p className="text-sm font-bold text-white">Drop your subtitle file here</p>
                <p className="text-xs text-white/60">
                  Instant local WebVTT conversion — nothing leaves your device.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono font-bold text-white/80">
                    .SRT
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono font-bold text-white/80">
                    .VTT
                  </span>
                </div>
              </div>

              {uploadError && (
                <div className="w-full px-3 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">
                  {uploadError}
                </div>
              )}

              <label className="px-5 py-2.5 rounded-xl bg-[#b0c6ff] text-[#002d6e] font-bold text-xs cursor-pointer hover:opacity-90 transition-opacity shadow-md">
                <span>Choose Subtitle File</span>
                <input type="file" accept=".srt,.vtt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          )}
        </div>
      </div>
    </PlayerSidePanel>
  );
};
