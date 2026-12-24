import { useEffect, useRef } from 'react';
import { ARTWORK_LOOP_END_SECONDS, BACKGROUND_VIDEO_SRC } from '../data/apps';
import type { VideoSettings } from '../types/tv';

interface VideoBackgroundProps {
  settings: VideoSettings;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

export function VideoBackground({ settings, onTimeUpdate }: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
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
          // Browser autoplay policy fallback: keep playing muted if unmuted autoplay is blocked
          if (!video.muted) {
            video.muted = true;
            video.play().catch(() => {});
          }
        });
      }
    }
  }, [settings.muted, settings.volume, settings.paused, settings.playbackRate]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    if (settings.loopArtworkOnly && video.currentTime >= ARTWORK_LOOP_END_SECONDS) {
      video.currentTime = 0;
      if (!settings.paused) {
        video.play().catch(() => {});
      }
    }

    onTimeUpdate?.(video.currentTime, Number.isFinite(video.duration) ? video.duration : 26.76);
  };

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#050403] pointer-events-none select-none">
      <video
        ref={videoRef}
        src={BACKGROUND_VIDEO_SRC}
        autoPlay
        loop={!settings.loopArtworkOnly}
        muted={settings.muted}
        playsInline
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        className={`w-full h-full ${settings.fit === 'cover' ? 'object-cover' : 'object-contain'} transition-opacity duration-300`}
      />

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
