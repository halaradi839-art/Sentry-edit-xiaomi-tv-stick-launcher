import {
  Airplay,
  Cast,
  Disc3,
  FolderOpen,
  Gamepad2,
  Globe,
  Headphones,
  Layers,
  MonitorPlay,
  Music2,
  Play,
  Radio,
  Settings,
  ShoppingBag,
  Tv,
  Video,
} from 'lucide-react';
import type { TvAppItem } from '../types/tv';

interface AppLogoProps {
  app: TvAppItem;
  size?: 'sm' | 'md' | 'lg';
}

export function AppLogo({ app, size = 'md' }: AppLogoProps) {
  if (app.iconBase64) {
    const imgSize =
      size === 'lg' ? 'w-16 h-16' : size === 'sm' ? 'w-11 h-11' : 'w-14 h-14';
    return (
      <img
        src={app.iconBase64}
        alt={app.name}
        referrerPolicy="no-referrer"
        className={`${imgSize} object-contain rounded-xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]`}
      />
    );
  }

  const iconClass =
    size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';

  const wordClass =
    size === 'lg'
      ? 'text-3xl tracking-tight font-bold'
      : size === 'sm'
      ? 'text-base tracking-tight font-bold'
      : 'text-xl tracking-tight font-bold';

  switch (app.id) {
    case 'netflix':
      return (
        <span
          className={`font-display select-none ${size === 'lg' ? 'text-5xl' : 'text-4xl'} font-extrabold leading-none tv-text-shadow-lg`}
          style={{ color: '#FF2430' }}
        >
          N
        </span>
      );
    case 'youtube':
      return (
        <div
          className={`flex items-center justify-center rounded-xl ${size === 'lg' ? 'w-16 h-11' : 'w-12 h-8'} shadow-md`}
          style={{ backgroundColor: '#FF0000' }}
        >
          <Play className={`${size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'} fill-white text-white ml-0.5`} />
        </div>
      );
    case 'prime-video':
      return (
        <div className="flex flex-col items-center leading-none tv-text-shadow">
          <span className={`font-display ${wordClass} text-white`}>prime</span>
          <svg viewBox="0 0 64 14" className="w-12 h-3 mt-0.5" fill="none">
            <path
              d="M6 3C18 11 42 12 56 4"
              stroke="#00C2FF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M52 2.5L57 4L54.5 9"
              stroke="#00C2FF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );
    case 'disney-plus':
      return (
        <span className={`font-display ${wordClass} text-white tv-text-shadow-lg`}>
          Disney<span style={{ color: '#60A5FA' }}>+</span>
        </span>
      );
    case 'max':
      return (
        <span className={`font-display ${size === 'lg' ? 'text-4xl' : 'text-2xl'} font-extrabold tracking-tight text-white tv-text-shadow-lg`}>
          max
        </span>
      );
    case 'apple-tv':
      return (
        <div className="flex items-center gap-1 text-white tv-text-shadow-lg">
          <Tv className={size === 'lg' ? 'w-7 h-7' : 'w-5 h-5'} strokeWidth={2.2} />
          <span className={`font-display ${size === 'lg' ? 'text-3xl' : 'text-xl'} font-semibold`}>tv</span>
        </div>
      );
    case 'smarttube':
      return (
        <div className="flex items-center gap-1.5 tv-text-shadow-lg">
          <div className="w-9 h-7 rounded-lg bg-red-600/90 border border-white/40 flex items-center justify-center">
            <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />
          </div>
          <span className="font-display font-bold text-base text-white">ST</span>
        </div>
      );
    case 'stremio':
      return (
        <div className="flex items-center justify-center tv-text-shadow-lg">
          <svg viewBox="0 0 48 48" className={size === 'lg' ? 'w-14 h-14' : 'w-10 h-10'} fill="none">
            <path d="M24 4L44 24L24 44L4 24L24 4Z" fill="#7C3AED" fillOpacity="0.88" stroke="white" strokeOpacity="0.6" strokeWidth="1.5" />
            <path d="M20 16L32 24L20 32V16Z" fill="white" />
          </svg>
        </div>
      );
    case 'crunchyroll':
      return (
        <div className="flex items-center justify-center">
          <svg viewBox="0 0 48 48" className={size === 'lg' ? 'w-13 h-13' : 'w-10 h-10'} fill="none">
            <circle cx="24" cy="24" r="18" fill="#F47521" />
            <circle cx="28" cy="26" r="11" fill="#12100E" />
            <circle cx="32" cy="22" r="4" fill="#F47521" />
          </svg>
        </div>
      );
    case 'twitch':
      return (
        <span className={`font-display ${wordClass} text-[#C4A1FF] tv-text-shadow-lg`}>
          twitch
        </span>
      );
    case 'pluto-tv':
      return (
        <span className={`font-display ${wordClass} text-white tv-text-shadow-lg`}>
          pluto<span style={{ color: '#F5C518' }}>.tv</span>
        </span>
      );
    case 'tubi':
      return (
        <span className={`font-display ${size === 'lg' ? 'text-4xl' : 'text-2xl'} font-extrabold tracking-tight tv-text-shadow-lg`} style={{ color: '#FF5E57' }}>
          tubi
        </span>
      );
    case 'spotify':
      return (
        <div className="flex items-center justify-center w-11 h-11 rounded-full bg-[#1DB954] shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="#08120B" strokeWidth="2.3" strokeLinecap="round">
            <path d="M5 9.2c4.5-1.4 9.7-1.1 14 1.1" />
            <path d="M6.2 13c3.8-1 8-.8 11.4 1" />
            <path d="M7.5 16.5c2.9-.7 6.1-.5 8.8.8" />
          </svg>
        </div>
      );
    case 'youtube-music':
      return (
        <div className="flex items-center justify-center w-11 h-11 rounded-full bg-[#FF0033] border border-white/60 shadow-md">
          <Music2 className="w-5 h-5 text-white" strokeWidth={2.4} />
        </div>
      );
    case 'tidal':
      return (
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex gap-1">
            <span className="w-2.5 h-2.5 rotate-45 bg-white shadow" />
            <span className="w-2.5 h-2.5 rotate-45 bg-white shadow" />
            <span className="w-2.5 h-2.5 rotate-45 bg-white shadow" />
          </div>
          <span className="w-2.5 h-2.5 rotate-45 bg-sky-300 shadow" />
        </div>
      );
    case 'tunein':
      return <Radio className={`${iconClass} text-teal-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]`} strokeWidth={2} />;
    case 'kodi':
      return (
        <div className="flex items-center justify-center">
          <svg viewBox="0 0 48 48" className={size === 'lg' ? 'w-13 h-13' : 'w-10 h-10'} fill="none">
            <path d="M24 5L43 24L24 43L5 24L24 5Z" stroke="#38BDF8" strokeWidth="3.5" fill="rgba(23,178,231,0.22)" />
            <path d="M24 14L34 24L24 34L14 24L24 14Z" fill="#38BDF8" />
          </svg>
        </div>
      );
    case 'plex':
      return (
        <span className={`font-display ${size === 'lg' ? 'text-4xl' : 'text-2xl'} font-extrabold tracking-tight text-white tv-text-shadow-lg`}>
          plex<span style={{ color: '#F5B942' }}>›</span>
        </span>
      );
    case 'vlc':
      return <MonitorPlay className={`${iconClass} text-orange-400 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'airscreen':
      return <Airplay className={`${iconClass} text-sky-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'file-commander':
      return <FolderOpen className={`${iconClass} text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'tv-browser':
      return <Globe className={`${iconClass} text-slate-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'play-store':
      return <ShoppingBag className={`${iconClass} text-emerald-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'settings':
      return <Settings className={`${iconClass} text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={1.9} />;
    case 'retroarch':
      return <Gamepad2 className={`${iconClass} text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'steam-link':
      return <Cast className={`${iconClass} text-sky-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'moonlight':
      return <Disc3 className={`${iconClass} text-indigo-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    case 'geforce-now':
      return <Layers className={`${iconClass} text-lime-400 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} strokeWidth={2} />;
    default: {
      if (app.category === 'Music') {
        return <Headphones className={`${iconClass} drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} style={{ color: app.accent }} />;
      }
      if (app.category === 'Games') {
        return <Gamepad2 className={`${iconClass} drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} style={{ color: app.accent }} />;
      }
      if (app.category === 'Streaming' || app.category === 'Live & Anime') {
        return <Video className={`${iconClass} drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`} style={{ color: app.accent }} />;
      }
      return (
        <span
          className={`font-display ${size === 'lg' ? 'text-4xl' : 'text-2xl'} font-bold tv-text-shadow-lg`}
          style={{ color: app.accent }}
        >
          {app.name.slice(0, 2).toUpperCase()}
        </span>
      );
    }
  }
}
