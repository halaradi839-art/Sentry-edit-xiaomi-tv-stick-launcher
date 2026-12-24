export type AppCategory = 'Streaming' | 'Live & Anime' | 'Music' | 'Media & Tools' | 'Games';

export type NavTab = 'home' | 'apps' | 'favorites' | 'media';

export type GlassStyle = 'crystal' | 'tint' | 'frost';

export type VideoFit = 'cover' | 'contain';

export interface TvAppItem {
  id: string;
  name: string;
  packageName: string;
  category: AppCategory;
  accent: string;
  subtitle: string;
  version: string;
  size: string;
  isCustom?: boolean;
  url?: string;
  iconBase64?: string;
}

export interface VideoSettings {
  muted: boolean;
  volume: number;
  paused: boolean;
  playbackRate: number;
  fit: VideoFit;
  scrimOpacity: number; // 0 to 50 (default 0 for crystal clarity)
  glassStyle: GlassStyle;
  showRemote: boolean;
  tileSize: 'standard' | 'compact';
}

export interface NativeAndroidBridge {
  isNativeAndroidTV: () => boolean;
  getInstalledApps: () => string;
  launchApp: (packageName: string) => boolean;
  openTvSettings: () => void;
  setVideoMuted: (muted: boolean) => void;
  setVideoPaused: (paused: boolean) => void;
  setVideoVolume: (volume: number) => void;
  setVideoFit: (fit: string) => void;
  setVideoSpeed: (rate: number) => void;
}

declare global {
  interface Window {
    AndroidTV?: NativeAndroidBridge;
  }
}
