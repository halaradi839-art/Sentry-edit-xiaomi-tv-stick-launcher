import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { APP_CATEGORIES } from '../data/apps';
import type { AppCategory, TvAppItem } from '../types/tv';

interface AddAppModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (app: TvAppItem) => void;
}

const ACCENTS = ['#F5B942', '#EF4444', '#38BDF8', '#1DB954', '#8B5CF6', '#F47521'];

export function AddAppModal({ open, onClose, onAdd }: AddAppModalProps) {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<AppCategory>('Streaming');
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [url, setUrl] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    onAdd({
      id: `custom-${slug}-${Date.now()}`,
      name: trimmed,
      packageName: `com.tv.custom.${slug || 'app'}`,
      category,
      accent,
      subtitle: subtitle.trim() || 'Custom TV shortcut',
      version: '1.0',
      size: 'Shortcut',
      isCustom: true,
      url: url.trim() || undefined,
    });

    setName('');
    setSubtitle('');
    setUrl('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/32"
      role="dialog"
      aria-modal="true"
      aria-label="Add TV app shortcut"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-[#0e0c0a]/82 backdrop-blur-xl border border-white/25 p-7 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-white">Add App Shortcut</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="app-name" className="text-xs font-medium text-white/80">
              App name
            </label>
            <input
              id="app-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jellyfin"
              className="w-full rounded-xl bg-white/8 border border-white/18 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#f5b942]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="app-sub" className="text-xs font-medium text-white/80">
              Short note
            </label>
            <input
              id="app-sub"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Home media library"
              className="w-full rounded-xl bg-white/8 border border-white/18 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#f5b942]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="app-cat" className="text-xs font-medium text-white/80">
              Category
            </label>
            <select
              id="app-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as AppCategory)}
              className="w-full rounded-xl bg-[#181512] border border-white/18 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#f5b942]"
            >
              {APP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="app-url" className="text-xs font-medium text-white/80">
              Web link (optional)
            </label>
            <input
              id="app-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl bg-white/8 border border-white/18 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#f5b942]"
            />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-white/80">Accent color</span>
            <div className="flex items-center gap-2.5">
              {ACCENTS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccent(hex)}
                  aria-label={`Accent ${hex}`}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                    accent === hex ? 'scale-115 ring-2 ring-white ring-offset-2 ring-offset-[#12100d]' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#f5b942] hover:bg-[#f7c55f] text-[#141008] transition-colors cursor-pointer"
          >
            Save Shortcut
          </button>
        </div>
      </form>
    </div>
  );
}
