import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import type { NavTab } from '../types/tv';

interface TopBarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  muted: boolean;
  onToggleMute: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  scrolled: boolean;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'apps', label: 'Apps' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'media', label: 'Media' },
];

export function TopBar({
  activeTab,
  onTabChange,
  muted,
  onToggleMute,
  onOpenSearch,
  onOpenSettings,
  scrolled,
}: TopBarProps) {
  const [timeText, setTimeText] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeText(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 h-16 md:h-20 px-6 md:px-12 flex items-center justify-between gap-8 transition-colors duration-200 ${
        scrolled ? 'bg-black/20' : 'bg-transparent'
      }`}
    >
      {/* Zone 1: Single-line wordmark */}
      <button
        type="button"
        onClick={() => onTabChange('home')}
        className="font-display text-xl md:text-2xl font-bold tracking-tight text-white tv-text-shadow-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-md"
      >
        Mi TV
      </button>

      {/* Zone 2: Clean single-line text navigation tabs */}
      <nav aria-label="TV Launcher Sections" className="flex items-center gap-5 md:gap-8 overflow-x-auto no-scrollbar">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative py-2 text-sm md:text-base font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer tv-text-shadow focus-visible:outline-none focus-visible:text-amber-300 ${
                isActive ? 'text-white font-semibold' : 'text-white/80 hover:text-white'
              }`}
            >
              {item.label}
              {isActive && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#f5b942] shadow-[0_0_8px_rgba(245,185,66,0.9)]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Clock + compact icon controls */}
      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          title="Search apps"
          aria-label="Search apps"
          className="w-10 h-10 flex items-center justify-center rounded-full text-white/90 hover:text-white hover:bg-black/30 transition-colors cursor-pointer tv-text-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Search className="w-[18px] h-[18px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute background video (M)' : 'Mute background video (M)'}
          aria-label={muted ? 'Unmute background video' : 'Mute background video'}
          className="w-10 h-10 flex items-center justify-center rounded-full text-white/90 hover:text-white hover:bg-black/30 transition-colors cursor-pointer tv-text-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {muted ? (
            <VolumeX className="w-[18px] h-[18px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]" />
          ) : (
            <Volume2 className="w-[18px] h-[18px] text-[#f5b942] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Background and menu settings"
          aria-label="Background and menu settings"
          className="w-10 h-10 flex items-center justify-center rounded-full text-white/90 hover:text-white hover:bg-black/30 transition-colors cursor-pointer tv-text-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <SlidersHorizontal className="w-[18px] h-[18px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]" />
        </button>

        <span className="pl-2 ml-1 border-l border-white/25 font-display text-base md:text-lg font-medium tabular-nums text-white tv-text-shadow whitespace-nowrap shrink-0">
          {timeText || '12:00'}
        </span>
      </div>
    </header>
  );
}
