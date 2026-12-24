import { useEffect, useState } from 'react';
import { ExternalLink, Play, Star, Trash2, X } from 'lucide-react';
import type { TvAppItem } from '../types/tv';
import { AppLogo } from './AppLogo';

interface AppLaunchModalProps {
  app: TvAppItem | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (appId: string) => void;
  onRemoveCustom: (appId: string) => void;
}

export function AppLaunchModal({
  app,
  isFavorite,
  onClose,
  onToggleFavorite,
  onRemoveCustom,
}: AppLaunchModalProps) {
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    setLaunching(false);
  }, [app?.id]);

  if (!app) return null;

  const handleOpen = () => {
    if (window.AndroidTV?.isNativeAndroidTV?.()) {
      const ok =
        app.packageName === 'com.android.tv.settings'
          ? (window.AndroidTV.openTvSettings(), true)
          : window.AndroidTV.launchApp(app.packageName);
      if (ok) {
        onClose();
        return;
      }
    }
    setLaunching(true);
    window.setTimeout(() => {
      setLaunching(false);
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/32"
      role="dialog"
      aria-modal="true"
      aria-label={app.name}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-[#0e0c0a]/72 backdrop-blur-xl border border-white/25 p-7 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close app modal"
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-5">
          <div className="w-28 aspect-[16/10] rounded-2xl bg-black/35 border border-white/25 flex items-center justify-center shrink-0">
            <AppLogo app={app} size="md" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold text-white truncate">{app.name}</h2>
            <p className="text-sm text-white/75 mt-0.5">{app.subtitle}</p>
            <p className="text-xs text-white/50 mt-2 tabular-nums">
              {app.category} · v{app.version} · {app.size}
            </p>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/12 text-xs text-white/55 font-mono truncate">
          {app.packageName}
        </div>

        {launching ? (
          <div className="mt-6 py-3.5 px-4 rounded-xl bg-[#f5b942]/18 border border-[#f5b942]/45 text-sm font-medium text-[#f5b942] text-center">
            Launching {app.name} on Xiaomi TV Stick…
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpen}
              className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#f5b942] hover:bg-[#f7c55f] text-[#141008] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-[#141008]" />
              Open App
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(app.id)}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-[#f5b942] text-[#f5b942]' : ''}`} />
              {isFavorite ? 'Pinned' : 'Pin'}
            </button>

            {app.url && (
              <a
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-white transition-colors"
                title={`Visit ${app.name}`}
                aria-label={`Visit ${app.name}`}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            {app.isCustom && (
              <button
                type="button"
                onClick={() => {
                  onRemoveCustom(app.id);
                  onClose();
                }}
                aria-label={`Delete ${app.name}`}
                title="Remove custom shortcut"
                className="flex items-center justify-center w-10 h-10 rounded-xl bg-red-500/18 hover:bg-red-500/30 border border-red-400/30 text-red-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
