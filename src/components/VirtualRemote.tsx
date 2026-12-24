import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface VirtualRemoteProps {
  visible: boolean;
  muted: boolean;
  paused: boolean;
  onDirection: (dir: 'up' | 'down' | 'left' | 'right') => void;
  onOk: () => void;
  onBack: () => void;
  onHome: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onClose: () => void;
}

export function VirtualRemote({
  visible,
  muted,
  paused,
  onDirection,
  onOk,
  onBack,
  onHome,
  onToggleMute,
  onTogglePause,
  onClose,
}: VirtualRemoteProps) {
  if (!visible) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-40 w-36 rounded-[28px] bg-[#12100e]/85 backdrop-blur-lg border border-white/20 p-3 shadow-2xl flex flex-col items-center gap-3 select-none"
      aria-label="Virtual Xiaomi TV Stick Remote"
    >
      <div className="w-full flex items-center justify-between px-1">
        <span className="text-[11px] font-medium text-white/60">Mi Remote</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Hide remote"
          className="text-white/55 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* D-pad ring */}
      <div className="relative w-26 h-26 rounded-full bg-white/8 border border-white/15 flex items-center justify-center">
        <button
          type="button"
          onClick={() => onDirection('up')}
          aria-label="Remote Up"
          className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-7 flex items-center justify-center text-white/80 hover:text-[#f5b942] cursor-pointer"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDirection('down')}
          aria-label="Remote Down"
          className="absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-7 flex items-center justify-center text-white/80 hover:text-[#f5b942] cursor-pointer"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDirection('left')}
          aria-label="Remote Left"
          className="absolute left-1 top-1/2 -translate-y-1/2 w-7 h-8 flex items-center justify-center text-white/80 hover:text-[#f5b942] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDirection('right')}
          aria-label="Remote Right"
          className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-8 flex items-center justify-center text-white/80 hover:text-[#f5b942] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onOk}
          aria-label="Remote OK"
          className="w-11 h-11 rounded-full bg-[#f5b942] hover:bg-[#f7c55f] text-[#141008] text-xs font-bold shadow-md cursor-pointer transition-transform active:scale-95"
        >
          OK
        </button>
      </div>

      {/* Back / Home */}
      <div className="w-full grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onBack}
          title="Back"
          aria-label="Back"
          className="h-9 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white/85 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onHome}
          title="Home"
          aria-label="Home"
          className="h-9 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white/85 cursor-pointer"
        >
          <Home className="w-4 h-4" />
        </button>
      </div>

      {/* Mute / Play-Pause */}
      <div className="w-full grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute video' : 'Mute video'}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="h-9 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white/85 cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#f5b942]" />}
        </button>
        <button
          type="button"
          onClick={onTogglePause}
          title={paused ? 'Play video' : 'Pause video'}
          aria-label={paused ? 'Play video' : 'Pause video'}
          className="h-9 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white/85 cursor-pointer"
        >
          {paused ? <Play className="w-3.5 h-3.5 fill-white" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
