export interface PlayerEpisode {
  id: number;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  overview?: string;
  stillPath?: string | null;
  durationMinutes?: number | null;
  airDate?: string;
  progressPercent?: number;
}

export interface PlayerSeason {
  seasonNumber: number;
  name: string;
  episodeCount?: number;
}

export interface PlayerSubtitleTrack {
  id: string | number;
  label: string;
  lang: string;
  url?: string;
  content?: string;
  isCustom?: boolean;
  isDefault?: boolean;
  source?: string;
}

export interface SubtitleStylePreferences {
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  background: 'none' | 'shadow' | 'dim' | 'solid';
  color: 'white' | 'yellow' | 'cyan';
}

export interface PlayerQualityLevel {
  id: number;
  label: string;
  height?: number;
  bitrate?: number;
}

/** Per-title playback prefs (quality, subs, speed, volume) — app-owned persistence. */
export interface PlaybackPrefs {
  qualityHeight?: 'auto' | number;
  subtitleLang?: string | 'off';
  playbackSpeed?: number;
  volume?: number;
  muted?: boolean;
}

export type PlayerState =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'ended'
  | 'error';

export type ActiveOverlay =
  | 'none'
  | 'episodes'
  | 'subtitles'
  | 'settings'
  | 'speed'
  | 'quality'
  | 'subtitle-search';

export interface SubtitleSearchParams {
  query?: string;
  language?: string;
  tmdbId?: number;
  mediaType?: 'movie' | 'tv';
  season?: number;
  episode?: number;
}

export interface NetwatchPlayerProps {
  /** Master HLS or MP4 stream URL (omit with `previewMode` for chrome-only Storybook) */
  src?: string;
  /** Media title (e.g. series or film title) */
  title: string;
  /** Subtitle or episode label (e.g. "S1:E1 • Cyber City") */
  subtitle?: string;
  /** Overview/synopsis text */
  overview?: string;
  /** Video poster / backdrop image */
  poster?: string;
  /** Media type: movie or tv */
  mediaType?: 'movie' | 'tv';
  /** TMDB ID */
  tmdbId?: number;
  /** Current season number */
  season?: number;
  /** Current episode number */
  episode?: number;
  /** All available seasons for selection */
  seasons?: PlayerSeason[];
  /** Episodes in the current active season */
  episodes?: PlayerEpisode[];
  /** Upstream extracted subtitle tracks */
  initialSubtitles?: PlayerSubtitleTrack[];
  /** Callback when user selects another episode in the drawer */
  onSelectEpisode?: (seasonNumber: number, episodeNumber: number) => void;
  /** Callback when user changes season in the episode panel (app should fetch episodes) */
  onSeasonChange?: (seasonNumber: number) => void;
  /** Show loading state in episode panel while app fetches episodes */
  episodesLoading?: boolean;
  /** Callback when user clicks back arrow */
  onBack?: () => void;
  /** Autoplay stream on mount */
  autoPlay?: boolean;
  /** Start time in seconds */
  startTime?: number;
  /** Time update callback */
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  /** Stream ended callback */
  onEnded?: () => void;
  /** Stream error callback */
  onError?: (error: unknown) => void;
  /** Custom container class */
  className?: string;
  /** inline = rounded card; theater = edge-to-edge for watch pages */
  variant?: 'inline' | 'theater';
  /** Optional quality/audio badges (omit hardcoded HD labels) */
  badges?: string[];
  /** Show synopsis HUD when controls are visible */
  showMetadata?: boolean;
  /** Initial side panel (Storybook / tests); defaults to closed */
  initialOverlay?: ActiveOverlay;
  /** Chrome-only preview: no HLS decode (Storybook / design review) */
  previewMode?: boolean;
  /** Mock duration in seconds when `previewMode` is true */
  previewDuration?: number;
  /** Mock playhead position when `previewMode` is true */
  previewCurrentTime?: number;
  /** Pre-set error overlay (Storybook) */
  initialError?: string | null;
  /** Injected subtitle search (app provides API); omit to hide search tab behavior */
  onSearchSubtitles?: (
    params: SubtitleSearchParams
  ) => Promise<PlayerSubtitleTrack[]>;
  /** Skip-intro window. When currentTime is inside [start, end] a "Skip Intro" button appears. */
  skipIntro?: { start: number; end: number };
  /** Chapter markers rendered as tick marks on the timeline scrubber. */
  chapters?: { time: number; label: string }[];
  /** Optional key for app-side prefs storage (not read by player). */
  prefsKey?: string;
  /** Initial playback prefs to restore after refresh */
  initialPlaybackPrefs?: PlaybackPrefs;
  /** Called when user changes quality, subs, speed, or volume */
  onPlaybackPrefsChange?: (patch: Partial<PlaybackPrefs>) => void;
}

/** @deprecated Use `NetwatchPlayer` — removed in a future release */
export type NetflixPlayerProps = NetwatchPlayerProps;
