'use client';

import React from 'react';
import { cn } from '@ripperdoc-chrome77/utils';
import { VideoPlayerProps } from './VideoPlayer.types';
import { useVideoPlayer } from './hooks/useVideoPlayer';
import { usePlayerControls } from './hooks/usePlayerControls';
import { usePlayerHotkeys } from './hooks/usePlayerHotkeys';
import { PlayerHeader } from './components/PlayerHeader';
import { PlayerOverlays } from './components/PlayerOverlays';
import { PlayerScrubber } from './components/PlayerScrubber';
import { PlayerControlsBar } from './components/PlayerControlsBar';
import { PlayerSettingsMenu } from './components/PlayerSettingsMenu';

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  initialSubtitles,
  poster,
  title,
  subtitle,
  brandTitle = 'Netwatch',
  startTime = 0,
  autoPlay = true,
  onTimeUpdate,
  onEnded,
  onError,
  onBack,
  className,
}) => {
  // 1. Core Video & Stream Hook
  const {
    containerRef,
    videoRef,
    isPlaying,
    isBuffering,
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
  } = useVideoPlayer({
    src,
    initialSubtitles,
    autoPlay,
    startTime,
    onTimeUpdate,
    onEnded,
    onError,
  });

  // 2. Controls & Gestures Hook
  const {
    showControls,
    activeMenu,
    setActiveMenu,
    hoverTime,
    setHoverTime,
    hoverPosition,
    setHoverPosition,
    tapRipple,
    resetHideTimer,
    handleTouch,
  } = usePlayerControls({
    isPlaying,
    seekRelative,
  });

  // 3. Global Hotkeys Hook
  usePlayerHotkeys({
    togglePlay,
    toggleFullscreen,
    toggleMute,
    seekRelative,
    handleVolumeChange,
    volume,
    selectSubtitle,
    currentSubtitle,
    onCloseMenu: () => setActiveMenu('none'),
    resetHideTimer,
  });

  const qualityLabel =
    currentQuality === -1
      ? '4K DIRECT HLS'
      : `${qualities.find((q) => q.id === currentQuality)?.label || 'HD'} HLS`;

  return (
    <div
      ref={containerRef}
      onMouseMove={resetHideTimer}
      onMouseLeave={() => isPlaying && activeMenu === 'none' && resetHideTimer()}
      onTouchStart={(e) => handleTouch(e, containerRef.current)}
      className={cn(
        'group relative w-full aspect-video bg-black select-none overflow-hidden rounded-2xl border border-[var(--rd-color-outline-variant,#424654)]/30 shadow-2xl font-body-md transition-all',
        isFullscreen && 'rounded-none border-0 w-screen h-screen',
        className
      )}
    >
      {/* 1. Underlying HTML5 Video Element */}
      <video
        ref={videoRef}
        poster={poster}
        playsInline
        controls={false}
        crossOrigin="anonymous"
        disablePictureInPicture={false}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => {
          if (onEnded) onEnded();
        }}
        className="w-full h-full object-contain"
      >
        {subtitles.map((sub, idx) =>
          sub.url ? (
            <track
              key={sub.id !== undefined ? sub.id : idx}
              kind="subtitles"
              src={sub.url}
              srcLang={sub.lang || 'en'}
              label={sub.label}
              default={currentSubtitle === sub.id}
            />
          ) : null
        )}
      </video>

      {/* 2. Interactive Surface Click Layer (Toggles Play/Pause, shields from Chrome PiP hover button) */}
      <div
        onClick={togglePlay}
        className="absolute inset-0 z-10 cursor-pointer"
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
      />

      {/* 3. Ambient Vignettes, Buffering Spinner, Center Play Button & Mobile Ripples */}
      <PlayerOverlays
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        showControls={showControls}
        tapRipple={tapRipple}
        onTogglePlay={togglePlay}
      />

      {/* 4. Top Header Overlay */}
      <PlayerHeader
        title={title}
        subtitle={subtitle}
        brandTitle={brandTitle}
        currentQualityLabel={qualityLabel}
        showControls={showControls}
        onBack={onBack}
      />

      {/* 5. Bottom Controls Tray */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'absolute bottom-0 inset-x-0 z-30 px-4 sm:px-8 md:px-12 pb-4 sm:pb-6 md:pb-8 pt-6 flex flex-col gap-2.5 sm:gap-3.5 w-full transition-all duration-300',
          showControls
            ? 'opacity-100 pointer-events-auto translate-y-0'
            : 'opacity-0 pointer-events-none translate-y-2'
        )}
      >
        {/* Scrubber Timeline */}
        <PlayerScrubber
          currentTime={currentTime}
          duration={duration}
          bufferedEnd={bufferedEnd}
          hoverTime={hoverTime}
          hoverPosition={hoverPosition}
          setHoverTime={setHoverTime}
          setHoverPosition={setHoverPosition}
          onSeek={seekTo}
          onResetTimer={resetHideTimer}
        />

        {/* Action Controls Bar */}
        <PlayerControlsBar
          isPlaying={isPlaying}
          onTogglePlay={togglePlay}
          onSeekRelative={seekRelative}
          volume={volume}
          isMuted={isMuted}
          onVolumeChange={handleVolumeChange}
          onToggleMute={toggleMute}
          currentTime={currentTime}
          duration={duration}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onTogglePiP={togglePiP}
          activeMenu={activeMenu}
          onToggleMenu={setActiveMenu}
          subtitles={subtitles}
          currentSubtitle={currentSubtitle}
          qualities={qualities}
          currentQuality={currentQuality}
          playbackSpeed={playbackSpeed}
        />
      </div>

      {/* 6. Settings Popover Menus (Subtitles, Quality, Speed) */}
      <PlayerSettingsMenu
        activeMenu={activeMenu}
        onCloseMenu={() => setActiveMenu('none')}
        subtitles={subtitles}
        currentSubtitle={currentSubtitle}
        onSelectSubtitle={selectSubtitle}
        qualities={qualities}
        currentQuality={currentQuality}
        onSelectQuality={selectQuality}
        playbackSpeed={playbackSpeed}
        onSelectSpeed={selectSpeed}
      />
    </div>
  );
};
