import { useEffect, useRef } from 'react';
import { BACKGROUND_VIDEO_DURATION, BACKGROUND_VIDEO_SRC } from '../data/apps';
import type { VideoSettings } from '../types/tv';

interface VideoBackgroundProps {
  settings: VideoSettings;
  isNativeAndroid: boolean;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

export function VideoBackground({
  settings,
  isNativeAndroid,
  onTimeUpdate,
}: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // When running inside the Xiaomi TV Stick APK, drive the hardware-accelerated native MediaPlayer directly
  useEffect(() => {
    if (!isNativeAndroid || !window.AndroidTV) return;
    window.AndroidTV.setVideoMuted(settings.muted);
    window.AndroidTV.setVideoVolume(settings.volume);
    window.AndroidTV.setVideoPaused(settings.paused);
    window.AndroidTV.setVideoFit(settings.fit);
    window.AndroidTV.setVideoSpeed(settings.playbackRate);
  }, [
    isNativeAndroid,
    settings.muted,
    settings.volume,
    settings.paused,
    settings.fit,
    settings.playbackRate,
  ]);

  // Browser preview HTML5 video controls
  useEffect(() => {
    if (isNativeAndroid) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = settings.muted;
    video.volume = Math.max(0, Math.min(1, settings.volume));
    video.playbackRate = settings.playbackRate;

    if (settings.paused) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (!video.muted) {
            video.muted = true;
            video.play().catch(() => {});
          }
        });
      }
    }
  }, [isNativeAndroid, settings.muted, settings.volume, settings.paused, settings.playbackRate]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    onTimeUpdate?.(
      video.currentTime,
      Number.isFinite(video.duration) ? video.duration : BACKGROUND_VIDEO_DURATION
    );
  };

  return (
    <div
      className={`fixed inset-0 z-0 overflow-hidden pointer-events-none select-none ${
        isNativeAndroid ? 'bg-transparent' : 'bg-[#050403]'
      }`}
    >
      {!isNativeAndroid && (
        <video
          ref={videoRef}
          src={BACKGROUND_VIDEO_SRC}
          autoPlay
          loop
          muted={settings.muted}
          playsInline
          preload="auto"
          onTimeUpdate={handleTimeUpdate}
          className={`w-full h-full ${
            settings.fit === 'cover' ? 'object-cover' : 'object-contain'
          } transition-opacity duration-300`}
        />
      )}

      {/* User-controlled uniform dim layer — defaults to 0% so the video is crystal clear */}
      {settings.scrimOpacity > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-200"
          style={{ backgroundColor: `rgba(5, 4, 3, ${settings.scrimOpacity / 100})` }}
        />
      )}

      {/* Subtle top edge gradient only for crisp white nav clock readability */}
      <div
        className="absolute inset-x-0 top-0 h-28"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.14) 55%, transparent 100%)',
        }}
      />
    </div>
  );
}
