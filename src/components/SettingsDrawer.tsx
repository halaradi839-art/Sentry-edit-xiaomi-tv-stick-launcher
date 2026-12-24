import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { GlassStyle, VideoSettings } from '../types/tv';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: VideoSettings;
  currentTime: number;
  duration: number;
  onUpdate: (patch: Partial<VideoSettings>) => void;
  onReset: () => void;
}

const GLASS_OPTIONS: { id: GlassStyle; label: string; note: string }[] = [
  { id: 'crystal', label: 'Crystal', note: 'Zero blur' },
  { id: 'tint', label: 'Tint', note: 'Light shade' },
  { id: 'frost', label: 'Frost', note: 'Soft blur' },
];

const SPEED_OPTIONS = [0.75, 1, 1.25];

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function SettingsDrawer({
  open,
  onClose,
  settings,
  currentTime,
  duration,
  onUpdate,
  onReset,
}: SettingsDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="TV Launcher Settings">
      {/* Ultra-light backdrop click catcher so live video preview stays visible while tweaking sliders */}
      <div
        className="flex-1 bg-black/15 cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-[360px] h-full bg-[#0d0b09]/78 backdrop-blur-xl border-l border-white/18 p-6 flex flex-col overflow-y-auto no-scrollbar shadow-2xl">
        <div className="flex items-center justify-between pb-5 border-b border-white/12">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">Display & Video</h2>
            <p className="text-xs text-white/65 mt-0.5 tabular-nums">
              {formatSeconds(currentTime)} / {formatSeconds(duration)} · Xiaomi TV Stick
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 py-6 space-y-7">
          {/* Menu Glass Clarity */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Apps Menu Clarity</h3>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/8">
              {GLASS_OPTIONS.map((opt) => {
                const active = settings.glassStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate({ glassStyle: opt.id })}
                    className={`py-2 px-2 rounded-lg text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#f5b942] text-[#141008] font-semibold'
                        : 'text-white/80 hover:text-white hover:bg-white/8'
                    }`}
                  >
                    <div className="text-xs leading-tight whitespace-nowrap">{opt.label}</div>
                    <div className={`text-[11px] leading-tight mt-0.5 ${active ? 'text-[#141008]/75' : 'text-white/50'}`}>
                      {opt.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Background Dimness */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="scrim-range" className="text-sm font-semibold text-white">
                Background Dimness
              </label>
              <span className="text-xs font-medium tabular-nums text-[#f5b942]">
                {settings.scrimOpacity}%
              </span>
            </div>
            <input
              id="scrim-range"
              type="range"
              min={0}
              max={50}
              step={2}
              value={settings.scrimOpacity}
              onChange={(e) => onUpdate({ scrimOpacity: Number(e.target.value) })}
              className="w-full tv-slider"
            />
            <p className="text-xs text-white/55">Keep at 0% for full unaltered video brightness.</p>
          </section>

          {/* Playback & Audio */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Background Video</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdate({ paused: !settings.paused })}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/16 border border-white/12 text-sm font-medium text-white transition-colors cursor-pointer"
              >
                {settings.paused ? <Play className="w-4 h-4 fill-white" /> : <Pause className="w-4 h-4" />}
                <span>{settings.paused ? 'Play' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdate({ muted: !settings.muted })}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/16 border border-white/12 text-sm font-medium text-white transition-colors cursor-pointer"
              >
                {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#f5b942]" />}
                <span>{settings.muted ? 'Muted' : 'Sound On'}</span>
              </button>
            </div>

            {/* Volume slider */}
            <div className="pt-1 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="vol-range" className="text-xs text-white/75">
                  Video Audio Volume
                </label>
                <span className="text-xs tabular-nums text-white/75">
                  {Math.round(settings.volume * 100)}%
                </span>
              </div>
              <input
                id="vol-range"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volume}
                onChange={(e) => onUpdate({ volume: Number(e.target.value), muted: false })}
                className="w-full tv-slider"
              />
            </div>

            {/* Playback Speed */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-white/75">Speed</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-white/8">
                {SPEED_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onUpdate({ playbackRate: rate })}
                    className={`px-2.5 py-1 rounded-md text-xs tabular-nums transition-colors cursor-pointer ${
                      settings.playbackRate === rate
                        ? 'bg-white text-[#141008] font-semibold'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            {/* Fit mode */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-white/75">Video Framing</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-white/8">
                <button
                  type="button"
                  onClick={() => onUpdate({ fit: 'cover' })}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                    settings.fit === 'cover'
                      ? 'bg-white text-[#141008] font-semibold'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Maximize2 className="w-3 h-3" />
                  Fill
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate({ fit: 'contain' })}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                    settings.fit === 'contain'
                      ? 'bg-white text-[#141008] font-semibold'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Minimize2 className="w-3 h-3" />
                  Fit
                </button>
              </div>
            </div>

            {/* Loop artwork only */}
            <button
              type="button"
              onClick={() => onUpdate({ loopArtworkOnly: !settings.loopArtworkOnly })}
              className="w-full flex items-center justify-between py-3 px-3.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer text-left"
            >
              <div>
                <div className="text-sm font-medium text-white">Skip outro card</div>
                <div className="text-xs text-white/55">Loop 0:00–0:19 continuously</div>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  settings.loopArtworkOnly ? 'bg-[#f5b942] justify-end' : 'bg-white/20 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>
          </section>

          {/* Layout & Remote */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-white">TV Controls</h3>

            <div className="flex items-center justify-between">
              <span className="text-xs text-white/75">Tile Scale</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-white/8">
                <button
                  type="button"
                  onClick={() => onUpdate({ tileSize: 'standard' })}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                    settings.tileSize === 'standard'
                      ? 'bg-white text-[#141008] font-semibold'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Standard
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate({ tileSize: 'compact' })}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer ${
                    settings.tileSize === 'compact'
                      ? 'bg-white text-[#141008] font-semibold'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Compact
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onUpdate({ showRemote: !settings.showRemote })}
              className="w-full flex items-center justify-between py-3 px-3.5 rounded-xl bg-white/6 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer text-left"
            >
              <div>
                <div className="text-sm font-medium text-white">On-screen Mi Remote</div>
                <div className="text-xs text-white/55">Test D-pad arrows with mouse</div>
              </div>
              <span
                className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  settings.showRemote ? 'bg-[#f5b942] justify-end' : 'bg-white/20 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </span>
            </button>
          </section>
        </div>

        <div className="pt-4 border-t border-white/12 flex items-center justify-between">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <span className="text-xs text-white/45">Arrows · Enter · M · P</span>
        </div>
      </aside>
    </div>
  );
}
