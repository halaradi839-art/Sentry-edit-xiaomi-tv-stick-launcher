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
}

export interface VideoSettings {
  muted: boolean;
  volume: number;
  paused: boolean;
  playbackRate: number;
  loopArtworkOnly: boolean;
  fit: VideoFit;
  scrimOpacity: number; // 0 to 50 (default 0 for crystal clarity)
  glassStyle: GlassStyle;
  showRemote: boolean;
  tileSize: 'standard' | 'compact';
}
