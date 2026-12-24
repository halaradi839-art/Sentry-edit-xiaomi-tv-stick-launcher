import { Star } from 'lucide-react';
import type { GlassStyle, TvAppItem } from '../types/tv';
import { AppLogo } from './AppLogo';

interface AppTileProps {
  app: TvAppItem;
  isFocused: boolean;
  isFavorite: boolean;
  glassStyle: GlassStyle;
  compact?: boolean;
  onFocus: () => void;
  onLaunch: (app: TvAppItem) => void;
  onToggleFavorite: (appId: string) => void;
  tileRef?: (el: HTMLDivElement | null) => void;
}

const GLASS_CLASS_MAP: Record<GlassStyle, { idle: string; active: string }> = {
  // Crystal clear: zero blur, ultra-transparent so the live video shines sharply through every tile
  crystal: {
    idle: 'bg-black/14 border border-white/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]',
    active: 'bg-black/26 border border-white/85 tv-focus-ring',
  },
  // Light tint: clean translucent dark pane without blurring video detail
  tint: {
    idle: 'bg-black/42 border border-white/22',
    active: 'bg-black/56 border border-white/85 tv-focus-ring',
  },
  // Soft frost: light frosted glass option
  frost: {
    idle: 'bg-black/34 backdrop-blur-md border border-white/24',
    active: 'bg-black/48 backdrop-blur-md border border-white/90 tv-focus-ring',
  },
};

export function AppTile({
  app,
  isFocused,
  isFavorite,
  glassStyle,
  compact = false,
  onFocus,
  onLaunch,
  onToggleFavorite,
  tileRef,
}: AppTileProps) {
  const glass = GLASS_CLASS_MAP[glassStyle];

  return (
    <div
      ref={tileRef}
      data-tv-tile="true"
      tabIndex={0}
      role="button"
      aria-label={`${app.name} — ${app.subtitle}`}
      onMouseEnter={onFocus}
      onFocus={onFocus}
      onClick={() => onLaunch(app)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onLaunch(app);
        }
      }}
      className="group relative flex flex-col items-start gap-2.5 focus:outline-none cursor-pointer select-none shrink-0"
    >
      {/* Main clear-glass 16:9 TV tile */}
      <div
        className={`relative w-full aspect-[16/10] rounded-2xl flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isFocused ? `${glass.active} scale-[1.06] z-10` : `${glass.idle} hover:border-white/55`
        }`}
      >
        {/* Subtle bottom-corner accent gleam — keeps 90%+ of tile crystal clear */}
        <span
          aria-hidden="true"
          className="absolute bottom-2.5 left-3 right-3 h-[2px] rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-80"
          style={{
            background: `linear-gradient(90deg, ${app.accent}, transparent)`,
            opacity: isFocused ? 0.95 : undefined,
          }}
        />

        <AppLogo app={app} size={compact ? 'sm' : 'md'} />

        {/* Pin/unpin favorite action visible when focused or already pinned */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(app.id);
          }}
          aria-label={isFavorite ? `Remove ${app.name} from favorites` : `Pin ${app.name} to favorites`}
          title={isFavorite ? 'Remove from favorites (F)' : 'Pin to favorites (F)'}
          className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center transition-opacity duration-150 cursor-pointer ${
            isFavorite
              ? 'opacity-100 bg-black/45 text-[#f5b942]'
              : isFocused
              ? 'opacity-90 bg-black/45 text-white/85 hover:text-[#f5b942]'
              : 'opacity-0 group-hover:opacity-80 bg-black/35 text-white/80'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-[#f5b942]' : ''}`} />
        </button>
      </div>

      {/* Unboxed crisp title right below the tile with video-safe optical shadow */}
      <div className="w-full px-1 flex items-baseline justify-between gap-2 min-w-0">
        <span
          className={`font-display ${
            compact ? 'text-sm' : 'text-[15px]'
          } font-semibold tracking-wide truncate tv-text-shadow transition-colors duration-150 ${
            isFocused ? 'text-white' : 'text-white/92'
          }`}
        >
          {app.name}
        </span>
      </div>
    </div>
  );
}
