import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  APP_CATEGORIES,
  BACKGROUND_VIDEO_DURATION,
  DEFAULT_APPS,
  DEFAULT_FAVORITE_IDS,
} from './data/apps';
import type { AppCategory, NavTab, TvAppItem, VideoSettings } from './types/tv';
import { VideoBackground } from './components/VideoBackground';
import { TopBar } from './components/TopBar';
import { AppTile } from './components/AppTile';
import { SettingsDrawer } from './components/SettingsDrawer';
import { AppLaunchModal } from './components/AppLaunchModal';
import { AddAppModal } from './components/AddAppModal';
import { VirtualRemote } from './components/VirtualRemote';

const STORAGE_KEYS = {
  favorites: 'mi-tv-stick-favorites-v1',
  customApps: 'mi-tv-stick-custom-apps-v1',
  settings: 'mi-tv-stick-settings-v1',
};

const DEFAULT_SETTINGS: VideoSettings = {
  muted: true,
  volume: 0.7,
  paused: false,
  playbackRate: 1,
  fit: 'cover',
  scrimOpacity: 0, // Crystal clear by default
  glassStyle: 'crystal', // Zero blur by default
  showRemote: false,
  tileSize: 'standard',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function categorizeNativePackage(pkg: string, name: string): AppCategory {
  const p = `${pkg} ${name}`.toLowerCase();
  if (/netflix|youtube|prime|amazonvideo|disney|hbo|max|stremio|smarttube|apple\.atve|hulu|peacock/.test(p)) {
    return 'Streaming';
  }
  if (/crunchyroll|twitch|pluto|tubi|live|iptv|tivimate|anime/.test(p)) {
    return 'Live & Anime';
  }
  if (/spotify|music|tidal|tunein|deezer|soundcloud|radio/.test(p)) {
    return 'Music';
  }
  if (/game|retroarch|steam|moonlight|geforce|emulator|arcade|ppsspp|dolphin/.test(p)) {
    return 'Games';
  }
  return 'Media & Tools';
}

export default function App() {
  const isNativeAndroid = useMemo(
    () => typeof window !== 'undefined' && Boolean(window.AndroidTV?.isNativeAndroidTV?.()),
    []
  );

  const [nativeApps, setNativeApps] = useState<TvAppItem[] | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<AppCategory | 'All'>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addAppOpen, setAddAppOpen] = useState(false);
  const [launchedApp, setLaunchedApp] = useState<TvAppItem | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(BACKGROUND_VIDEO_DURATION);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.favorites, DEFAULT_FAVORITE_IDS)
  );
  const [customApps, setCustomApps] = useState<TvAppItem[]>(() =>
    loadJson<TvAppItem[]>(STORAGE_KEYS.customApps, [])
  );
  const [settings, setSettings] = useState<VideoSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<VideoSettings>>(STORAGE_KEYS.settings, {}),
  }));

  const [focusedAppId, setFocusedAppId] = useState<string>(
    DEFAULT_FAVORITE_IDS[0] ?? DEFAULT_APPS[0].id
  );

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const allAppsAnchorRef = useRef<HTMLElement | null>(null);

  // Mark document root transparent when running inside the Xiaomi TV Stick APK
  useEffect(() => {
    if (!isNativeAndroid) return;
    document.documentElement.classList.add('android-native');
    try {
      const raw = window.AndroidTV?.getInstalledApps() ?? '[]';
      const parsed = JSON.parse(raw) as Array<{
        name: string;
        packageName: string;
        iconBase64?: string;
      }>;
      if (Array.isArray(parsed) && parsed.length > 0) {
        const mapped: TvAppItem[] = parsed.map((item) => ({
          id: item.packageName,
          name: item.name,
          packageName: item.packageName,
          category: categorizeNativePackage(item.packageName, item.name),
          accent: '#F5B942',
          subtitle: item.packageName,
          version: 'Installed',
          size: 'TV App',
          iconBase64: item.iconBase64 || undefined,
        }));
        setNativeApps(mapped);
        setFavoriteIds((prev) => {
          const valid = prev.filter((id) => mapped.some((m) => m.id === id));
          return valid.length > 0 ? valid : mapped.slice(0, 8).map((m) => m.id);
        });
        setFocusedAppId(mapped[0].id);
      }
    } catch {
      // Fallback to default catalog
    }
    return () => {
      document.documentElement.classList.remove('android-native');
    };
  }, [isNativeAndroid]);

  const allApps = useMemo(() => {
    const base = nativeApps && nativeApps.length > 0 ? nativeApps : DEFAULT_APPS;
    return [...base, ...customApps];
  }, [nativeApps, customApps]);

  const favoriteApps = useMemo(() => {
    const byId = new Map(allApps.map((a) => [a.id, a]));
    return favoriteIds.map((id) => byId.get(id)).filter((a): a is TvAppItem => Boolean(a));
  }, [allApps, favoriteIds]);

  const focusedApp = useMemo(
    () => allApps.find((a) => a.id === focusedAppId) ?? favoriteApps[0] ?? allApps[0],
    [allApps, favoriteApps, focusedAppId]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allApps.filter((app) => {
      const matchesCat =
        activeTab === 'apps' && selectedCategory !== 'All'
          ? app.category === selectedCategory
          : true;
      const matchesQuery = q
        ? app.name.toLowerCase().includes(q) ||
          app.subtitle.toLowerCase().includes(q) ||
          app.category.toLowerCase().includes(q)
        : true;
      return matchesCat && matchesQuery;
    });
  }, [allApps, activeTab, selectedCategory, searchQuery]);

  // Persist user preferences locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customApps, JSON.stringify(customApps));
    } catch {
      // ignore storage errors
    }
  }, [customApps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const updateSettings = useCallback((patch: Partial<VideoSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const toggleFavorite = useCallback((appId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  }, []);

  const addCustomApp = useCallback((app: TvAppItem) => {
    setCustomApps((prev) => [...prev, app]);
    setFavoriteIds((prev) => (prev.includes(app.id) ? prev : [...prev, app.id]));
    setFocusedAppId(app.id);
  }, []);

  const removeCustomApp = useCallback((appId: string) => {
    setCustomApps((prev) => prev.filter((a) => a.id !== appId));
    setFavoriteIds((prev) => prev.filter((id) => id !== appId));
  }, []);

  // On real Xiaomi TV Stick, open installed apps directly; on web preview open the launch modal
  const handleLaunchApp = useCallback(
    (app: TvAppItem) => {
      if (isNativeAndroid && !app.isCustom && window.AndroidTV) {
        if (app.packageName === 'com.android.tv.settings') {
          window.AndroidTV.openTvSettings();
          return;
        }
        const ok = window.AndroidTV.launchApp(app.packageName);
        if (ok) return;
      }
      setLaunchedApp(app);
    },
    [isNativeAndroid]
  );

  const handleTabChange = useCallback((tab: NavTab) => {
    setActiveTab(tab);
    setSearchOpen(false);
    setSearchQuery('');
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Spatial D-pad movement across visible TV tiles
  const moveFocus = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    const tiles = Array.from(
      document.querySelectorAll<HTMLElement>('[data-tv-tile="true"]')
    ).filter((el) => el.offsetParent !== null);

    if (tiles.length === 0) return;

    const current = document.activeElement as HTMLElement | null;
    if (!current || !tiles.includes(current)) {
      tiles[0].focus({ preventScroll: true });
      tiles[0].scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      return;
    }

    const curRect = current.getBoundingClientRect();
    const curX = curRect.left + curRect.width / 2;
    const curY = curRect.top + curRect.height / 2;

    let best: HTMLElement | null = null;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const tile of tiles) {
      if (tile === current) continue;
      const r = tile.getBoundingClientRect();
      const tx = r.left + r.width / 2;
      const ty = r.top + r.height / 2;
      const dx = tx - curX;
      const dy = ty - curY;

      let valid = false;
      let primary = 0;
      let secondary = 0;

      if (dir === 'left' && dx < -12) {
        valid = true;
        primary = Math.abs(dx);
        secondary = Math.abs(dy) * 2.4;
      } else if (dir === 'right' && dx > 12) {
        valid = true;
        primary = Math.abs(dx);
        secondary = Math.abs(dy) * 2.4;
      } else if (dir === 'up' && dy < -12) {
        valid = true;
        primary = Math.abs(dy);
        secondary = Math.abs(dx) * 1.4;
      } else if (dir === 'down' && dy > 12) {
        valid = true;
        primary = Math.abs(dy);
        secondary = Math.abs(dx) * 1.4;
      }

      if (!valid) continue;
      const score = primary + secondary;
      if (score < bestScore) {
        bestScore = score;
        best = tile;
      }
    }

    if (best) {
      best.focus({ preventScroll: true });
      best.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
  }, []);

  // Global Xiaomi TV Stick keyboard / remote shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        if (launchedApp) setLaunchedApp(null);
        else if (addAppOpen) setAddAppOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (searchOpen) {
          setSearchOpen(false);
          setSearchQuery('');
        } else if (activeTab !== 'home') {
          handleTabChange('home');
        }
        return;
      }

      if (isInput || launchedApp || addAppOpen || settingsOpen) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveFocus('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveFocus('right');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveFocus('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveFocus('down');
      } else if (e.key === 'm' || e.key === 'M') {
        updateSettings({ muted: !settings.muted });
      } else if (e.key === 'p' || e.key === 'P') {
        updateSettings({ paused: !settings.paused });
      } else if (e.key === 'f' || e.key === 'F') {
        if (focusedAppId) toggleFavorite(focusedAppId);
      } else if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab,
    addAppOpen,
    focusedAppId,
    handleTabChange,
    launchedApp,
    moveFocus,
    searchOpen,
    settings.muted,
    settings.paused,
    settingsOpen,
    toggleFavorite,
    updateSettings,
  ]);

  const handleScroll = () => {
    const top = scrollContainerRef.current?.scrollTop ?? 0;
    setScrolled(top > 36);
  };

  const gridColsClass =
    settings.tileSize === 'compact'
      ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4 md:gap-5'
      : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5 md:gap-6';

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden text-white ${
        isNativeAndroid ? 'bg-transparent' : 'bg-[#050403]'
      }`}
    >
      {/* Exact uploaded 1080p video background — native hardware MediaPlayer on APK, HTML5 video on web */}
      <VideoBackground
        settings={settings}
        isNativeAndroid={isNativeAndroid}
        onTimeUpdate={(t, d) => {
          setVideoTime(t);
          setVideoDuration(d);
        }}
      />

      {/* Minimal 3-zone header floating directly above video */}
      <TopBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        muted={settings.muted}
        onToggleMute={() => updateSettings({ muted: !settings.muted })}
        onOpenSearch={() => setSearchOpen((prev) => !prev)}
        onOpenSettings={() => setSettingsOpen(true)}
        scrolled={scrolled}
      />

      {/* Search overlay bar — keeps live video wide open underneath */}
      {searchOpen && (
        <div className="fixed inset-x-0 top-16 md:top-20 z-40 px-6 md:px-12 pt-3 pb-6 pointer-events-none">
          <div className="max-w-2xl mx-auto pointer-events-auto flex items-center gap-3 rounded-2xl bg-black/52 backdrop-blur-md border border-white/25 px-4 py-3 shadow-2xl">
            <Search className="w-5 h-5 text-[#f5b942] shrink-0" />
            <input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search TV apps, streaming, games…"
              className="flex-1 bg-transparent text-base text-white placeholder:text-white/55 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery('');
              }}
              className="text-xs font-medium text-white/75 hover:text-white px-2 py-1 rounded-md hover:bg-white/10 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Main transparent scrollable canvas — NO opaque sheet hiding the video when scrolling */}
      <main
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="relative z-10 h-full w-full overflow-y-auto no-scrollbar scroll-smooth"
      >
        {searchOpen && searchQuery.trim() ? (
          <section className="min-h-full px-6 md:px-12 pt-36 md:pt-40 pb-24">
            <div className="flex items-baseline justify-between mb-6">
              <h2 className="font-display text-2xl font-semibold text-white tv-text-shadow-lg">
                Results
              </h2>
              <span className="text-sm tabular-nums text-white/80 tv-text-shadow">
                {filteredApps.length} {filteredApps.length === 1 ? 'app' : 'apps'}
              </span>
            </div>
            {filteredApps.length === 0 ? (
              <div className="py-16 text-center text-white/85 tv-text-shadow-lg">
                No TV apps match “{searchQuery}”.
              </div>
            ) : (
              <div className={`grid ${gridColsClass}`}>
                {filteredApps.map((app) => (
                  <AppTile
                    key={app.id}
                    app={app}
                    isFocused={focusedAppId === app.id}
                    isFavorite={favoriteIds.includes(app.id)}
                    glassStyle={settings.glassStyle}
                    compact={settings.tileSize === 'compact'}
                    onFocus={() => setFocusedAppId(app.id)}
                    onLaunch={handleLaunchApp}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        ) : activeTab === 'home' ? (
          <>
            {/* Hero viewport: ~60% open video frame so the full HD clip shines uninterrupted */}
            <section className="min-h-screen flex flex-col justify-end px-6 md:px-12 pb-10 md:pb-12 pt-24">
              {focusedApp && (
                <div className="mb-5 md:mb-6 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white tv-text-shadow-lg truncate">
                      {focusedApp.name}
                    </h1>
                    <p className="text-sm md:text-base text-white/90 tv-text-shadow mt-1 flex items-center gap-2">
                      <span>{focusedApp.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{focusedApp.category}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      allAppsAnchorRef.current?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-white/85 hover:text-white tv-text-shadow cursor-pointer shrink-0 transition-colors"
                  >
                    <span>All Apps</span>
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Crystal-clear Favorites dock */}
              <div className="w-full overflow-x-auto no-scrollbar pb-2 -mx-2 px-2">
                <div className="grid grid-flow-col auto-cols-[164px] sm:auto-cols-[186px] md:auto-cols-[204px] gap-4 md:gap-5">
                  {favoriteApps.map((app) => (
                    <AppTile
                      key={app.id}
                      app={app}
                      isFocused={focusedAppId === app.id}
                      isFavorite
                      glassStyle={settings.glassStyle}
                      compact={settings.tileSize === 'compact'}
                      onFocus={() => setFocusedAppId(app.id)}
                      onLaunch={handleLaunchApp}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}

                  <button
                    type="button"
                    data-tv-tile="true"
                    onClick={() => setAddAppOpen(true)}
                    className="group flex flex-col items-start gap-2.5 focus:outline-none cursor-pointer"
                    aria-label="Add app shortcut"
                  >
                    <div
                      className={`w-full aspect-[16/10] rounded-2xl flex items-center justify-center border border-dashed border-white/35 transition-all duration-200 ${
                        settings.glassStyle === 'frost'
                          ? 'bg-black/28 backdrop-blur-md'
                          : settings.glassStyle === 'tint'
                          ? 'bg-black/38'
                          : 'bg-black/14'
                      } group-hover:border-white/75 group-focus-visible:tv-focus-ring`}
                    >
                      <Plus className="w-7 h-7 text-white/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]" />
                    </div>
                    <span className="font-display text-[15px] font-medium text-white/85 tv-text-shadow px-1">
                      Add App
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* Scrollable categorized apps menu — completely clear background, live video shines straight through */}
            <section
              ref={allAppsAnchorRef}
              className="px-6 md:px-12 pt-10 pb-24 space-y-12 md:space-y-16"
            >
              {APP_CATEGORIES.map((category) => {
                const items = allApps.filter((a) => a.category === category);
                if (items.length === 0) return null;

                return (
                  <div key={category} className="space-y-4">
                    <div className="flex items-baseline justify-between">
                      <h2 className="font-display text-xl md:text-2xl font-semibold text-white tv-text-shadow-lg">
                        {category}
                      </h2>
                      <span className="text-xs tabular-nums text-white/75 tv-text-shadow">
                        {items.length} apps
                      </span>
                    </div>

                    <div className={`grid ${gridColsClass}`}>
                      {items.map((app) => (
                        <AppTile
                          key={app.id}
                          app={app}
                          isFocused={focusedAppId === app.id}
                          isFavorite={favoriteIds.includes(app.id)}
                          glassStyle={settings.glassStyle}
                          compact={settings.tileSize === 'compact'}
                          onFocus={() => setFocusedAppId(app.id)}
                          onLaunch={handleLaunchApp}
                          onToggleFavorite={toggleFavorite}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-black/22 hover:bg-black/38 border border-white/25 text-sm font-medium text-white tv-text-shadow transition-colors cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                  Back to Home
                </button>
              </div>
            </section>
          </>
        ) : activeTab === 'apps' ? (
          <section className="min-h-full px-6 md:px-12 pt-24 md:pt-28 pb-24 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-display text-3xl font-bold text-white tv-text-shadow-lg">
                All Apps
              </h1>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {(['All', ...APP_CATEGORIES] as const).map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tv-text-shadow ${
                        active
                          ? 'bg-[#f5b942] text-[#141008] font-semibold [text-shadow:none]'
                          : 'bg-black/20 border border-white/20 text-white/85 hover:text-white hover:bg-black/35'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`grid ${gridColsClass}`}>
              {filteredApps.map((app) => (
                <AppTile
                  key={app.id}
                  app={app}
                  isFocused={focusedAppId === app.id}
                  isFavorite={favoriteIds.includes(app.id)}
                  glassStyle={settings.glassStyle}
                  compact={settings.tileSize === 'compact'}
                  onFocus={() => setFocusedAppId(app.id)}
                  onLaunch={handleLaunchApp}
                  onToggleFavorite={toggleFavorite}
                />
              ))}

              <button
                type="button"
                data-tv-tile="true"
                onClick={() => setAddAppOpen(true)}
                className="group flex flex-col items-start gap-2.5 focus:outline-none cursor-pointer"
              >
                <div className="w-full aspect-[16/10] rounded-2xl bg-black/14 border border-dashed border-white/35 flex items-center justify-center group-hover:border-white/75 group-focus-visible:tv-focus-ring transition-all">
                  <Plus className="w-7 h-7 text-white/85" />
                </div>
                <span className="font-display text-[15px] font-medium text-white/85 tv-text-shadow px-1">
                  Add App
                </span>
              </button>
            </div>
          </section>
        ) : activeTab === 'favorites' ? (
          <section className="min-h-full px-6 md:px-12 pt-24 md:pt-28 pb-24 space-y-8">
            <div className="flex items-baseline justify-between">
              <h1 className="font-display text-3xl font-bold text-white tv-text-shadow-lg">
                Pinned Favorites
              </h1>
              <span className="text-sm tabular-nums text-white/80 tv-text-shadow">
                {favoriteApps.length} pinned
              </span>
            </div>

            {favoriteApps.length === 0 ? (
              <div className="py-20 text-center space-y-4">
                <p className="text-base text-white/90 tv-text-shadow-lg">
                  No apps pinned yet. Click the star on any app tile to pin it here.
                </p>
                <button
                  type="button"
                  onClick={() => handleTabChange('apps')}
                  className="px-5 py-2.5 rounded-xl bg-[#f5b942] text-[#141008] text-sm font-semibold cursor-pointer"
                >
                  Browse Apps
                </button>
              </div>
            ) : (
              <div className={`grid ${gridColsClass}`}>
                {favoriteApps.map((app) => (
                  <AppTile
                    key={app.id}
                    app={app}
                    isFocused={focusedAppId === app.id}
                    isFavorite
                    glassStyle={settings.glassStyle}
                    compact={settings.tileSize === 'compact'}
                    onFocus={() => setFocusedAppId(app.id)}
                    onLaunch={handleLaunchApp}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Media / full-bleed background showcase view */
          <section className="h-full flex flex-col justify-end px-6 md:px-12 pb-10 md:pb-12">
            <div className="max-w-3xl rounded-2xl bg-black/26 border border-white/22 px-5 py-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => updateSettings({ paused: !settings.paused })}
                aria-label={settings.paused ? 'Play video' : 'Pause video'}
                className="w-11 h-11 rounded-full bg-[#f5b942] hover:bg-[#f7c55f] text-[#141008] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                {settings.paused ? (
                  <Play className="w-5 h-5 fill-[#141008] ml-0.5" />
                ) : (
                  <Pause className="w-5 h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ muted: !settings.muted })}
                aria-label={settings.muted ? 'Unmute video' : 'Mute video'}
                className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                {settings.muted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#f5b942]" />
                )}
              </button>

              <div className="flex-1 min-w-[160px]">
                <div className="flex items-center justify-between text-xs text-white/90 tv-text-shadow tabular-nums mb-1.5">
                  <span>Background Loop</span>
                  <span>
                    {formatTime(videoTime)} / {formatTime(videoDuration)}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full bg-[#f5b942] transition-all duration-150"
                    style={{
                      width: `${Math.min(
                        100,
                        (videoTime / Math.max(1, videoDuration)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    fit: settings.fit === 'cover' ? 'contain' : 'cover',
                  })
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-medium text-white whitespace-nowrap cursor-pointer transition-colors"
              >
                {settings.fit === 'cover' ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    Fit
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    Fill
                  </>
                )}
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Modals & Drawers */}
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        currentTime={videoTime}
        duration={videoDuration}
        onUpdate={updateSettings}
        onReset={resetSettings}
      />

      <AppLaunchModal
        app={launchedApp}
        isFavorite={launchedApp ? favoriteIds.includes(launchedApp.id) : false}
        onClose={() => setLaunchedApp(null)}
        onToggleFavorite={toggleFavorite}
        onRemoveCustom={removeCustomApp}
      />

      <AddAppModal
        open={addAppOpen}
        onClose={() => setAddAppOpen(false)}
        onAdd={addCustomApp}
      />

      <VirtualRemote
        visible={settings.showRemote}
        muted={settings.muted}
        paused={settings.paused}
        onDirection={moveFocus}
        onOk={() => {
          if (focusedApp) handleLaunchApp(focusedApp);
        }}
        onBack={() => {
          if (launchedApp) setLaunchedApp(null);
          else if (settingsOpen) setSettingsOpen(false);
          else if (searchOpen) setSearchOpen(false);
          else if (activeTab !== 'home') handleTabChange('home');
        }}
        onHome={() => handleTabChange('home')}
        onToggleMute={() => updateSettings({ muted: !settings.muted })}
        onTogglePause={() => updateSettings({ paused: !settings.paused })}
        onClose={() => updateSettings({ showRemote: false })}
      />
    </div>
  );
}
