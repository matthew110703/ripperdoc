import { useRef, useState, useEffect, useCallback } from 'react';
import Hls from 'hls.js';
import { QualityOption, SubtitleOption, AudioTrackOption } from '../VideoPlayer.types';

export interface UseVideoPlayerOptions {
  src: string;
  initialSubtitles?: SubtitleOption[];
  autoPlay?: boolean;
  startTime?: number;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  onError?: (error: unknown) => void;
}

export function useVideoPlayer({
  src,
  initialSubtitles,
  autoPlay = true,
  startTime = 0,
  onTimeUpdate,
  onEnded,
  onError,
}: UseVideoPlayerOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [bufferedEnd, setBufferedEnd] = useState<number>(0);

  // Audio state
  const [volume, setVolumeState] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [previousVolume, setPreviousVolume] = useState<number>(1);

  // View state
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Settings & Quality
  const [qualities, setQualities] = useState<QualityOption[]>([]);
  const [currentQuality, setCurrentQuality] = useState<number>(-1); // -1 = Auto
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [subtitles, setSubtitles] = useState<SubtitleOption[]>(() => {
    if (initialSubtitles && initialSubtitles.length > 0) {
      return [{ id: -1, label: 'Off' }, ...initialSubtitles];
    }
    return [];
  });
  const [currentSubtitle, setCurrentSubtitle] = useState<number>(-1); // -1 = Off
  const [audioTracks, setAudioTracks] = useState<AudioTrackOption[]>([]);
  const [currentAudio, setCurrentAudio] = useState<number>(0);

  // Sync external initialSubtitles if changed
  useEffect(() => {
    if (initialSubtitles && initialSubtitles.length > 0) {
      setSubtitles([{ id: -1, label: 'Off' }, ...initialSubtitles]);
    }
  }, [initialSubtitles]);

  // Initialize HLS Engine
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    let hlsInstance: Hls | null = null;
    setIsBuffering(true);

    if (Hls.isSupported() && (src.includes('.m3u8') || !src.endsWith('.mp4'))) {
      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90,
      });

      hlsRef.current = hlsInstance;
      hlsInstance.loadSource(src);
      hlsInstance.attachMedia(video);

      hlsInstance.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setIsBuffering(false);
        const mappedQualities: QualityOption[] = [
          { id: -1, label: 'Auto' },
          ...data.levels.map((level, idx) => ({
            id: idx,
            label: `${level.height}p`,
            height: level.height,
            bitrate: level.bitrate,
          })),
        ];
        mappedQualities.sort((a, b) => (b.height || 0) - (a.height || 0));
        setQualities(mappedQualities);

        if (startTime > 0) {
          video.currentTime = startTime;
        }

        if (autoPlay) {
          video.play().catch(() => {
            video.muted = true;
            setIsMuted(true);
            video.play().catch(() => {});
          });
        }
      });

      hlsInstance.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, (_, data) => {
        const subs: SubtitleOption[] = [
          { id: -1, label: 'Off' },
          ...data.subtitleTracks.map((track, index) => ({
            id: index,
            label: track.name || track.lang || `Track ${index + 1}`,
            lang: track.lang,
          })),
        ];
        setSubtitles(subs);
      });

      hlsInstance.on(Hls.Events.AUDIO_TRACKS_UPDATED, (_, data) => {
        const tracks: AudioTrackOption[] = data.audioTracks.map((track, index) => ({
          id: index,
          label: track.name || track.lang || `Audio ${index + 1}`,
          lang: track.lang,
        }));
        setAudioTracks(tracks);
      });

      hlsInstance.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        if (hlsInstance && hlsInstance.autoLevelEnabled) {
          const currentHeight = hlsInstance.levels[data.level]?.height;
          setQualities((prev) =>
            prev.map((q) => (q.id === -1 ? { ...q, label: `Auto (${currentHeight || 'HD'}p)` } : q))
          );
        }
      });

      hlsInstance.on(Hls.Events.ERROR, (_, errorData) => {
        if (errorData.fatal) {
          switch (errorData.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hlsInstance?.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hlsInstance?.recoverMediaError();
              break;
            default:
              hlsInstance?.destroy();
              if (onError) onError(errorData);
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
      if (startTime > 0) video.currentTime = startTime;
      if (autoPlay) {
        video.play().catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        });
      }
    } else {
      video.src = src;
      if (startTime > 0) video.currentTime = startTime;
      if (autoPlay) {
        video.play().catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        });
      }
    }

    return () => {
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsRef.current = null;
      }
    };
  }, [src, autoPlay, startTime, onError]);

  // Sync playback time & buffer
  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    setCurrentTime(video.currentTime);
    setDuration(video.duration || 0);

    if (video.buffered.length > 0) {
      for (let i = 0; i < video.buffered.length; i++) {
        if (
          video.buffered.start(i) <= video.currentTime &&
          video.buffered.end(i) >= video.currentTime
        ) {
          setBufferedEnd(video.buffered.end(i));
          break;
        }
      }
    }

    if (onTimeUpdate) {
      onTimeUpdate(video.currentTime, video.duration || 0);
    }
  }, [onTimeUpdate]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Controls API
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const seekRelative = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    const target = Math.max(0, Math.min(video.duration || 0, video.currentTime + seconds));
    video.currentTime = target;
    setCurrentTime(target);
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    const target = Math.max(0, Math.min(video.duration || 0, seconds));
    video.currentTime = target;
    setCurrentTime(target);
  }, []);

  const handleVolumeChange = useCallback((newVolume: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.max(0, Math.min(1, newVolume));
    video.volume = clamped;
    setVolumeState(clamped);
    if (clamped === 0) {
      video.muted = true;
      setIsMuted(true);
    } else if (isMuted) {
      video.muted = false;
      setIsMuted(false);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isMuted) {
      video.muted = false;
      setIsMuted(false);
      const restored = previousVolume > 0 ? previousVolume : 0.7;
      video.volume = restored;
      setVolumeState(restored);
    } else {
      setPreviousVolume(volume);
      video.muted = true;
      setIsMuted(true);
      video.volume = 0;
      setVolumeState(0);
    }
  }, [isMuted, previousVolume, volume]);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      try {
        await container.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.warn('Fullscreen request failed:', err);
      }
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  }, []);

  const togglePiP = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch (err) {
      console.warn('PiP failed:', err);
    }
  }, []);

  const selectQuality = useCallback((id: number) => {
    setCurrentQuality(id);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = id;
    }
  }, []);

  const selectSpeed = useCallback((speed: number) => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = speed;
      setPlaybackSpeed(speed);
    }
  }, []);

  const selectSubtitle = useCallback((id: number) => {
    setCurrentSubtitle(id);
    if (hlsRef.current) {
      hlsRef.current.subtitleTrack = id;
    }
    const video = videoRef.current;
    if (video && video.textTracks) {
      for (let i = 0; i < video.textTracks.length; i++) {
        video.textTracks[i].mode = i === id ? 'showing' : 'disabled';
      }
    }
  }, []);

  return {
    containerRef,
    videoRef,
    isPlaying,
    setIsPlaying,
    isBuffering,
    setIsBuffering,
    currentTime,
    duration,
    bufferedEnd,
    volume,
    isMuted,
    isFullscreen,
    qualities,
    currentQuality,
    playbackSpeed,
    subtitles,
    currentSubtitle,
    audioTracks,
    currentAudio,
    handleTimeUpdate,
    togglePlay,
    seekRelative,
    seekTo,
    handleVolumeChange,
    toggleMute,
    toggleFullscreen,
    togglePiP,
    selectQuality,
    selectSpeed,
    selectSubtitle,
  };
}
