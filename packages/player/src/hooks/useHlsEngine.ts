'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { PlaybackPrefs, PlayerQualityLevel, PlayerSubtitleTrack } from '../types/player.types';
import { EMPTY_SUBTITLES } from '../constants';

interface UseHlsEngineProps {
  src?: string;
  autoPlay?: boolean;
  startTime?: number;
  initialSubtitles?: PlayerSubtitleTrack[];
  subtitles: PlayerSubtitleTrack[];
  currentSubtitle: string | number | null;
  previewMode?: boolean;
  previewDuration?: number;
  previewCurrentTime?: number;
  initialPlaybackPrefs?: PlaybackPrefs;
  onPlaybackPrefsChange?: (patch: Partial<PlaybackPrefs>) => void;
  // Direct state setters — no dispatch/reducer
  setIsPlaying: (v: boolean) => void;
  setIsBuffering: (v: boolean) => void;
  setCurrentTime: (v: number) => void;
  setDuration: (v: number) => void;
  setBufferedEnd: (v: number) => void;
  setVolumeState: (v: number) => void;
  setIsMuted: (v: boolean) => void;
  setQualities: (v: PlayerQualityLevel[]) => void;
  setSubtitles: React.Dispatch<React.SetStateAction<PlayerSubtitleTrack[]>>;
  setCurrentSubtitle: (v: string | number | null) => void;
  setPlaybackSpeedState: (v: number) => void;
  setCurrentQuality: (v: number) => void;
  setIsFullscreen: (v: boolean) => void;
  setIsPiP: (v: boolean) => void;
  setError: (v: string | null) => void;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  onError?: (error: unknown) => void;
}

const MAX_NETWORK_RETRIES = 3;
const MAX_MEDIA_RETRIES = 2;

function isLikelyHlsSource(src: string): boolean {
  return (
    src.includes('.m3u8') ||
    /\/master(\.m3u8)?(\?|$)/i.test(src) ||
    src.includes('/manifest') ||
    src.includes('/api/stream')
  );
}

export function useHlsEngine({
  src,
  autoPlay = true,
  startTime = 0,
  initialSubtitles = EMPTY_SUBTITLES,
  subtitles,
  currentSubtitle,
  previewMode = false,
  previewDuration = 7200,
  previewCurrentTime = 0,
  initialPlaybackPrefs,
  onPlaybackPrefsChange,
  setIsPlaying,
  setIsBuffering,
  setCurrentTime,
  setDuration,
  setBufferedEnd,
  setVolumeState,
  setIsMuted,
  setQualities,
  setSubtitles,
  setCurrentSubtitle,
  setPlaybackSpeedState,
  setCurrentQuality,
  setIsFullscreen,
  setIsPiP,
  setError,
  onTimeUpdate,
  onEnded,
  onError,
}: UseHlsEngineProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<import('hls.js').default | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const savedVolumeRef = useRef(1);
  const previewTimeRef = useRef(previewCurrentTime || startTime);
  const previewPlayingRef = useRef(false);
  const previewInitializedRef = useRef(false);

  const initialSubtitlesRef = useRef(initialSubtitles);
  const startTimeRef = useRef(startTime);
  const hasAppliedStartTimeRef = useRef(false);
  const subtitlesRef = useRef(subtitles);
  const initialPlaybackPrefsRef = useRef(initialPlaybackPrefs);
  const onPlaybackPrefsChangeRef = useRef(onPlaybackPrefsChange);
  const appliedSubtitlePrefRef = useRef(false);

  useEffect(() => {
    initialPlaybackPrefsRef.current = initialPlaybackPrefs;
  }, [initialPlaybackPrefs]);

  useEffect(() => {
    onPlaybackPrefsChangeRef.current = onPlaybackPrefsChange;
  }, [onPlaybackPrefsChange]);

  useEffect(() => {
    initialSubtitlesRef.current = initialSubtitles;
  }, [initialSubtitles]);

  useEffect(() => {
    startTimeRef.current = startTime;
  }, [startTime]);

  useEffect(() => {
    subtitlesRef.current = subtitles;
  }, [subtitles]);

  const retryPlayback = useCallback(() => {
    hasAppliedStartTimeRef.current = false;
    setError(null);
    setIsBuffering(true);
    setReloadToken((t) => t + 1);
  }, [setError, setIsBuffering]);

  // Sync incoming initialSubtitles updates without blowing away uploaded/HLS tracks
  useEffect(() => {
    if (previewMode || initialSubtitles.length === 0) return;
    setSubtitles((prev) => {
      const merged = [...initialSubtitles];
      for (const existing of prev) {
        if (
          !merged.some(
            (item) =>
              item.id === existing.id ||
              item.label === existing.label ||
              (item.url && existing.url && item.url === existing.url)
          )
        ) {
          merged.push(existing);
        }
      }
      return merged;
    });
  }, [initialSubtitles, previewMode, setSubtitles]);

  // Restore subtitle language preference once tracks are available
  useEffect(() => {
    if (previewMode || appliedSubtitlePrefRef.current) return;
    const pref = initialPlaybackPrefsRef.current?.subtitleLang;
    if (pref === undefined) return;
    if (pref === 'off') {
      setCurrentSubtitle(null);
      appliedSubtitlePrefRef.current = true;
      return;
    }
    const match = subtitles.find(
      (t) => t.lang?.toLowerCase() === pref.toLowerCase() || t.label?.toLowerCase() === pref.toLowerCase()
    );
    if (match) {
      setCurrentSubtitle(match.id);
      appliedSubtitlePrefRef.current = true;
    }
  }, [subtitles, previewMode, setCurrentSubtitle]);

  // Preview mode bootstrap
  useEffect(() => {
    if (!previewMode) {
      previewInitializedRef.current = false;
      return;
    }
    if (previewInitializedRef.current) return;
    previewInitializedRef.current = true;

    const current = previewCurrentTime || startTimeRef.current;
    previewTimeRef.current = current;
    const subs = initialSubtitlesRef.current;
    if (subs.length > 0) setSubtitles(subs);
    setQualities([
      { id: -1, label: 'Auto (Best)' },
      { id: 0, label: '1080p', height: 1080 },
      { id: 1, label: '720p', height: 720 },
    ]);
    setCurrentTime(current);
    setDuration(previewDuration);
    setBufferedEnd(Math.min(previewDuration, current + 120));
    setIsPlaying(false);
    setIsBuffering(false);
    previewPlayingRef.current = false;
  }, [
    previewMode, previewDuration, previewCurrentTime,
    setSubtitles, setQualities, setCurrentTime, setDuration,
    setBufferedEnd, setIsPlaying, setIsBuffering,
  ]);

  // Initialize HLS / native stream (does NOT depend on startTime so async resume never reloads HLS)
  useEffect(() => {
    if (previewMode) return;
    const video = videoRef.current;
    if (!video || !src) return;

    let cancelled = false;
    hasAppliedStartTimeRef.current = false;
    let networkRetries = 0;
    let mediaRetries = 0;
    appliedSubtitlePrefRef.current = false;

    const prefs = initialPlaybackPrefsRef.current;
    if (prefs?.volume !== undefined) {
      video.volume = Math.min(1, Math.max(0, prefs.volume));
      setVolumeState(video.volume);
      savedVolumeRef.current = video.volume;
    }
    if (prefs?.muted) {
      video.muted = true;
      setIsMuted(true);
    }
    if (prefs?.playbackSpeed && prefs.playbackSpeed > 0) {
      video.playbackRate = prefs.playbackSpeed;
      setPlaybackSpeedState(prefs.playbackSpeed);
    }

    const tryApplyInitialSeek = () => {
      const target = startTimeRef.current;
      if (target > 0 && !hasAppliedStartTimeRef.current) {
        hasAppliedStartTimeRef.current = true;
        try {
          video.currentTime = target;
        } catch {
          hasAppliedStartTimeRef.current = false;
        }
      }
    };

    const mergeHlsSubtitles = (
      tracks: Array<{ name?: string; lang?: string; default?: boolean }>
    ) => {
      const hlsSubs: PlayerSubtitleTrack[] = tracks.map((sub, idx) => ({
        id: `hls-${idx}`,
        label: sub.name || sub.lang || `Track ${idx + 1}`,
        lang: sub.lang || 'en',
        isDefault: sub.default,
        source: 'HLS Stream',
      }));
      setSubtitles((prev) => {
        const externalTracks = prev.filter(
          (t) => !(typeof t.id === 'string' && t.id.startsWith('hls-'))
        );
        const base =
          externalTracks.length > 0 ? externalTracks : [...initialSubtitlesRef.current];
        return [...base, ...hlsSubs];
      });
    };

    void import('hls.js')
      .then(({ default: HlsLib }) => {
        if (cancelled) return;

        const isHlsSource = isLikelyHlsSource(src);
        const useHlsJs = HlsLib.isSupported() && isHlsSource;

        if (useHlsJs) {
          if (hlsRef.current) {
            hlsRef.current.destroy();
            hlsRef.current = null;
          }

          const hls = new HlsLib({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90,
          });
          hlsRef.current = hls;
          hls.loadSource(src);
          hls.attachMedia(video);

          hls.on(HlsLib.Events.MANIFEST_PARSED, (_, data) => {
            if (cancelled) return;
            const sortedLevels = data.levels
              .map((lvl, index) => ({
                id: index,
                label: lvl.height ? `${lvl.height}p` : `Stream ${index + 1}`,
                height: lvl.height,
                bitrate: lvl.bitrate,
              }))
              .sort((a, b) => (b.height || 0) - (a.height || 0));

            setQualities([{ id: -1, label: 'Auto (Best)' }, ...sortedLevels]);

            const qualityPref = initialPlaybackPrefsRef.current?.qualityHeight;
            if (qualityPref === 'auto' || qualityPref === undefined) {
              hls.currentLevel = -1;
              setCurrentQuality(-1);
            } else if (typeof qualityPref === 'number') {
              const levelIndex = data.levels.findIndex((lvl) => lvl.height === qualityPref);
              if (levelIndex >= 0) {
                hls.currentLevel = levelIndex;
                setCurrentQuality(levelIndex);
              }
            }

            if (hls.subtitleTracks?.length > 0) {
              mergeHlsSubtitles(hls.subtitleTracks);
            }

            tryApplyInitialSeek();
            setIsBuffering(false);

            if (autoPlay) {
              video.play().catch(() => {
                video.muted = true;
                setIsMuted(true);
                setVolumeState(0);
                video.play().catch((err) =>
                  console.warn('[Player] Autoplay prevented:', err)
                );
              });
            }
          });

          hls.on(HlsLib.Events.SUBTITLE_TRACKS_UPDATED, (_, data) => {
            if (cancelled || !data.subtitleTracks) return;
            mergeHlsSubtitles(data.subtitleTracks);
          });

          hls.on(HlsLib.Events.LEVEL_SWITCHED, (_, data) => {
            if (cancelled || hls.autoLevelEnabled) return;
            setCurrentQuality(data.level);
          });

          hls.on(HlsLib.Events.ERROR, (_, data) => {
            if (!data.fatal || cancelled) return;

            if (
              data.type === HlsLib.ErrorTypes.NETWORK_ERROR &&
              networkRetries < MAX_NETWORK_RETRIES
            ) {
              networkRetries += 1;
              hls.startLoad();
              return;
            }

            if (
              data.type === HlsLib.ErrorTypes.MEDIA_ERROR &&
              mediaRetries < MAX_MEDIA_RETRIES
            ) {
              mediaRetries += 1;
              if (mediaRetries === 2) {
                hls.swapAudioCodec();
              }
              hls.recoverMediaError();
              return;
            }

            hls.destroy();
            hlsRef.current = null;
            setIsBuffering(false);
            setError(data.details || 'Unable to load stream');
            onError?.(data);
          });
        } else if (
          video.canPlayType('application/vnd.apple.mpegurl') ||
          !isHlsSource
        ) {
          const handleMetadataSeek = () => {
            tryApplyInitialSeek();
          };
          video.addEventListener('loadedmetadata', handleMetadataSeek, { once: true });
          video.src = src;
          setIsBuffering(false);
          if (autoPlay) {
            video.play().catch(() => {
              video.muted = true;
              setIsMuted(true);
              setVolumeState(0);
              video.play().catch((err) =>
                console.warn('[Player] Direct playback prevented:', err)
              );
            });
          }
        } else {
          setIsBuffering(false);
          setError('HLS playback is not supported in this browser.');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setIsBuffering(false);
        setError(err instanceof Error ? err.message : 'Failed to initialize player');
        onError?.(err);
      });

    return () => {
      cancelled = true;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [
    src,
    autoPlay,
    previewMode,
    reloadToken,
    setIsBuffering,
    setError,
    setSubtitles,
    setQualities,
    setCurrentQuality,
    setIsMuted,
    setVolumeState,
    onError,
  ]);

  // Apply async resume startTime once after mount without reloading the stream
  useEffect(() => {
    if (previewMode || startTime <= 0 || hasAppliedStartTimeRef.current) return;
    const video = videoRef.current;
    if (!video) return;

    const applySeek = () => {
      if (hasAppliedStartTimeRef.current) return;
      if (video.currentTime < 3 && video.readyState >= 1) {
        hasAppliedStartTimeRef.current = true;
        video.currentTime = startTime;
      }
    };

    if (video.readyState >= 1) {
      applySeek();
      return;
    }

    video.addEventListener('loadedmetadata', applySeek, { once: true });
    return () => video.removeEventListener('loadedmetadata', applySeek);
  }, [startTime, previewMode]);

  // Sync active subtitle onto <video>.textTracks and hls.js whenever selection or track list updates
  useEffect(() => {
    if (previewMode) return;
    const video = videoRef.current;
    if (!video) return;

    const syncSubtitles = () => {
      if (hlsRef.current) {
        if (typeof currentSubtitle === 'string' && currentSubtitle.startsWith('hls-')) {
          const hlsIdx = Number(currentSubtitle.slice(4));
          hlsRef.current.subtitleTrack = Number.isNaN(hlsIdx) ? -1 : hlsIdx;
        } else {
          hlsRef.current.subtitleTrack = -1;
        }
      }

      if (!video.textTracks) return;
      const matchedItem = subtitles.find(
        (s) => s.id === currentSubtitle || s.label === currentSubtitle
      );
      const idStr = currentSubtitle !== null ? String(currentSubtitle) : '';

      for (let i = 0; i < video.textTracks.length; i++) {
        const track = video.textTracks[i];
        if (currentSubtitle === null) {
          track.mode = 'disabled';
          continue;
        }
        const isMatch =
          track.id === idStr ||
          track.label === idStr ||
          (matchedItem !== undefined && track.label === matchedItem.label);
        track.mode = isMatch ? 'showing' : 'disabled';
      }
    };

    syncSubtitles();
    const timer = setTimeout(syncSubtitles, 50);
    video.textTracks?.addEventListener?.('addtrack', syncSubtitles);
    return () => {
      clearTimeout(timer);
      video.textTracks?.removeEventListener?.('addtrack', syncSubtitles);
    };
  }, [currentSubtitle, subtitles, previewMode]);

  // Sync native video events → state
  useEffect(() => {
    if (previewMode) return;
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => { setIsPlaying(true); setIsBuffering(false); };
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onLoadedMetadata = () => {
      setCurrentTime(video.currentTime);
      if (video.duration && !isNaN(video.duration)) setDuration(video.duration);
    };
    const onVideoError = () => {
      if (!video.getAttribute('src') && !hlsRef.current) return;
      const message = video.error?.message || 'Video playback failed';
      setIsBuffering(false);
      setError(message);
      if (onError) onError(video.error);
    };
    const onEndedEvent = () => {
      setIsPlaying(false);
      if (onEnded) onEnded();
    };
    const onEnterPiP = () => setIsPiP(true);
    const onLeavePiP = () => setIsPiP(false);

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('error', onVideoError);
    video.addEventListener('ended', onEndedEvent);
    video.addEventListener('enterpictureinpicture', onEnterPiP);
    video.addEventListener('leavepictureinpicture', onLeavePiP);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('error', onVideoError);
      video.removeEventListener('ended', onEndedEvent);
      video.removeEventListener('enterpictureinpicture', onEnterPiP);
      video.removeEventListener('leavepictureinpicture', onLeavePiP);
    };
  }, [
    previewMode, reloadToken,
    setIsPlaying, setIsBuffering, setCurrentTime, setDuration, setError, setIsPiP, onError, onEnded,
  ]);

  // Fullscreen change sync (including webkit prefix for Safari)
  useEffect(() => {
    const handler = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const fsEl = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      setIsFullscreen(Boolean(fsEl && (fsEl === containerRef.current || fsEl === videoRef.current)));
    };
    document.addEventListener('fullscreenchange', handler);
    document.addEventListener('webkitfullscreenchange', handler);
    return () => {
      document.removeEventListener('fullscreenchange', handler);
      document.removeEventListener('webkitfullscreenchange', handler);
    };
  }, [setIsFullscreen]);

  const handleTimeUpdate = useCallback(() => {
    if (previewMode) return;
    const video = videoRef.current;
    if (!video) return;

    let buf = 0;
    const ct = video.currentTime;
    for (let i = 0; i < video.buffered.length; i++) {
      const start = video.buffered.start(i);
      const end = video.buffered.end(i);
      if (ct >= start - 0.5 && ct <= end + 0.5) {
        buf = end;
        break;
      }
    }
    if (buf === 0 && video.buffered.length > 0) {
      buf = video.buffered.end(video.buffered.length - 1);
    }

    setCurrentTime(ct);
    if (video.duration && !isNaN(video.duration)) setDuration(video.duration);
    setBufferedEnd(buf);

    if (onTimeUpdate) onTimeUpdate(ct, video.duration);
  }, [previewMode, setCurrentTime, setDuration, setBufferedEnd, onTimeUpdate]);

  const togglePlay = useCallback(() => {
    if (previewMode) {
      if (previewPlayingRef.current) {
        setIsPlaying(false);
        previewPlayingRef.current = false;
      } else {
        setIsPlaying(true);
        previewPlayingRef.current = true;
      }
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video.play().catch(console.error);
    } else {
      video.pause();
    }
  }, [previewMode, setIsPlaying]);

  const seekTo = useCallback(
    (seconds: number) => {
      if (previewMode) {
        const target = Math.max(0, Math.min(seconds, previewDuration));
        previewTimeRef.current = target;
        setCurrentTime(target);
        setDuration(previewDuration);
        setBufferedEnd(Math.min(previewDuration, target + 120));
        return;
      }
      const video = videoRef.current;
      if (!video) return;
      video.currentTime = Math.max(0, Math.min(seconds, video.duration || 0));
    },
    [previewMode, previewDuration, setCurrentTime, setDuration, setBufferedEnd]
  );

  const seekRelative = useCallback(
    (delta: number) => {
      if (previewMode) {
        seekTo(previewTimeRef.current + delta);
        return;
      }
      const video = videoRef.current;
      if (!video) return;
      seekTo(video.currentTime + delta);
    },
    [seekTo, previewMode]
  );

  // setVolume: syncs both the video element and state
  const setVolume = useCallback(
    (val: number) => {
      const video = videoRef.current;
      const clamped = Math.max(0, Math.min(1, val));
      if (clamped > 0) savedVolumeRef.current = clamped;
      setVolumeState(clamped);
      setIsMuted(clamped === 0);
      if (video) {
        video.volume = clamped;
        video.muted = clamped === 0;
      }
      onPlaybackPrefsChangeRef.current?.({ volume: clamped, muted: clamped === 0 });
    },
    [setVolumeState, setIsMuted]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted || video.volume === 0) {
      const restored = savedVolumeRef.current > 0 ? savedVolumeRef.current : 1;
      video.muted = false;
      video.volume = restored;
      setVolumeState(restored);
      setIsMuted(false);
      onPlaybackPrefsChangeRef.current?.({ volume: restored, muted: false });
    } else {
      savedVolumeRef.current = video.volume;
      video.muted = true;
      setVolumeState(0);
      setIsMuted(true);
      onPlaybackPrefsChangeRef.current?.({ volume: 0, muted: true });
    }
  }, [setVolumeState, setIsMuted]);

  const setPlaybackSpeed = useCallback(
    (speed: number) => {
      const video = videoRef.current;
      if (video) video.playbackRate = speed;
      setPlaybackSpeedState(speed);
      onPlaybackPrefsChangeRef.current?.({ playbackSpeed: speed });
    },
    [setPlaybackSpeedState]
  );

  const selectQuality = useCallback(
    (qualityId: number) => {
      if (hlsRef.current) hlsRef.current.currentLevel = qualityId;
      setCurrentQuality(qualityId);
      if (qualityId === -1) {
        onPlaybackPrefsChangeRef.current?.({ qualityHeight: 'auto' });
        return;
      }
      const height = hlsRef.current?.levels?.[qualityId]?.height;
      if (typeof height === 'number') {
        onPlaybackPrefsChangeRef.current?.({ qualityHeight: height });
      }
    },
    [setCurrentQuality]
  );

  const selectSubtitle = useCallback(
    (subtitleId: string | number | null) => {
      setCurrentSubtitle(subtitleId);
      if (subtitleId === null) {
        onPlaybackPrefsChangeRef.current?.({ subtitleLang: 'off' });
        return;
      }
      const track = subtitlesRef.current.find((t) => t.id === subtitleId);
      onPlaybackPrefsChangeRef.current?.({
        subtitleLang: track?.lang || String(subtitleId),
      });
    },
    [setCurrentSubtitle]
  );

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!container) return;

    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const isFs = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);

    if (!isFs) {
      try {
        if (container.requestFullscreen) {
          await container.requestFullscreen();
        } else if (container.webkitRequestFullscreen) {
          await container.webkitRequestFullscreen();
        } else if (video?.webkitEnterFullscreen) {
          video.webkitEnterFullscreen();
        }
        setIsFullscreen(true);
      } catch (err) {
        console.warn('[Player] Fullscreen request failed:', err);
      }
    } else {
      try {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
        setIsFullscreen(false);
      } catch (err) {
        console.warn('[Player] Exit fullscreen failed:', err);
      }
    }
  }, [setIsFullscreen]);

  const togglePiP = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiP(false);
      } else if (document.pictureInPictureEnabled && video.requestPictureInPicture) {
        await video.requestPictureInPicture();
        setIsPiP(true);
      }
    } catch (err) {
      console.warn('[Player] PiP failed:', err);
    }
  }, [setIsPiP]);

  return {
    videoRef,
    containerRef,
    hlsRef,
    savedVolumeRef,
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
  };
}
