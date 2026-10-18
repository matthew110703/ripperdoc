export interface QualityOption {
  id: number; // -1 for auto
  label: string; // e.g. "Auto (1080p)", "1080p", "720p"
  height?: number;
  bitrate?: number;
}

export interface AudioTrackOption {
  id: number;
  label: string;
  lang?: string;
}

export interface SubtitleOption {
  id: number; // -1 for Off
  label: string;
  lang?: string;
  url?: string;
}

export interface VideoPlayerProps {
  /**
   * Direct HLS stream manifest (.m3u8) or MP4 URL
   */
  src: string;
  /**
   * Optional initial external subtitle tracks (WebVTT)
   */
  initialSubtitles?: SubtitleOption[];
  /**
   * Poster image displayed before playback begins or while buffering initially
   */
  poster?: string;
  /**
   * Title displayed in the player header
   */
  title?: string;
  /**
   * Subtitle / Episode label (e.g. "S1:E3 • Point of Departure")
   */
  subtitle?: string;
  /**
   * Brand or platform tag (defaults to "Netwatch")
   */
  brandTitle?: string;
  /**
   * Initial start timestamp in seconds (for resuming playback)
   */
  startTime?: number;
  /**
   * Autoplay on mount (defaults to true)
   */
  autoPlay?: boolean;
  /**
   * Callback fired on playback progress
   */
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  /**
   * Callback fired when stream finishes
   */
  onEnded?: () => void;
  /**
   * Callback when an unrecoverable stream error occurs
   */
  onError?: (error: unknown) => void;
  /**
   * Callback when the user clicks the exit/back button
   */
  onBack?: () => void;
  /**
   * Optional container className override
   */
  className?: string;
}
