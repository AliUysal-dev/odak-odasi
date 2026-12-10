import { useEffect, useState } from 'react';
import { CloudRain, Waves, Radio, Volume2, VolumeX } from 'lucide-react';
import { ambientEngine } from '../utils/ambientEngine';

const CHANNELS = [
  {
    id: 'rain',
    label: 'Hafif Yağmur',
    sub: 'Pembe gürültü yağışı',
    icon: CloudRain,
  },
  {
    id: 'brown',
    label: 'Kahverengi Ses',
    sub: 'Derin odak bası (1/f²)',
    icon: Waves,
  },
  {
    id: 'room',
    label: 'Sıcak Oda Tonu',
    sub: 'Yumuşak armonik fon',
    icon: Radio,
  },
];

export default function AmbientMixer({ ambient, muted, onToggleChannel, onVolumeChange, onToggleMute }) {
  const [bars, setBars] = useState(() => new Array(16).fill(0.12));
  const activeCount = Object.values(ambient).filter((c) => c.enabled).length;
  const isPlaying = !muted && activeCount > 0;

  useEffect(() => {
    if (!isPlaying) {
      setBars(new Array(16).fill(0.12));
      return;
    }
    let rafId;
    const tick = () => {
      setBars(ambientEngine.getVisualizerBars(16));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  return (
    <section
      aria-label="Ortam sesi mikseri"
      className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 transition-colors duration-200"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[var(--ink)]">
            Akustik Ortam Mikseri
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Tarayıcıda anlık üretilen çevrimdışı Web Audio ses katmanları
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Live acoustic level meter */}
          <div
            aria-hidden="true"
            className="hidden sm:flex h-7 items-end gap-[3px] rounded-lg bg-[var(--ground)] px-2.5 py-1.5 border border-[var(--line)]"
          >
            {bars.map((v, i) => (
              <span
                key={i}
                className="w-[3px] rounded-full transition-[height] duration-75"
                style={{
                  height: `${Math.max(18, Math.round(v * 100))}%`,
                  backgroundColor: isPlaying ? 'var(--signal)' : 'var(--line)',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ortam sesini aç' : 'Ortam sesini sessize al'}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
              muted
                ? 'border-[var(--signal)] bg-[var(--signal-soft)] text-[var(--signal)]'
                : 'border-[var(--line)] bg-[var(--ground)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{muted ? 'Sessiz' : activeCount > 0 ? `${activeCount} Aktif` : 'Kapalı'}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {CHANNELS.map((ch) => {
          const Icon = ch.icon;
          const state = ambient[ch.id];
          const on = state.enabled && !muted;
          return (
            <div
              key={ch.id}
              className={`rounded-xl border p-3.5 transition-all duration-150 ${
                state.enabled
                  ? 'border-[var(--ink)] bg-[var(--ground)]'
                  : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--muted)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
                  style={{
                    backgroundColor: on ? 'var(--signal)' : 'var(--well)',
                    color: on ? '#FFFFFF' : 'var(--muted)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={state.enabled}
                  aria-label={`${ch.label} kanalını aç veya kapat`}
                  onClick={() => onToggleChannel(ch.id)}
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                    state.enabled ? 'bg-[var(--signal)]' : 'bg-[var(--well)]'
                  }`}
                >
                  <span
                    className={`block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                      state.enabled ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleChannel(ch.id)}
                className="mt-2.5 block w-full text-left cursor-pointer group"
              >
                <div className="text-xs font-semibold text-[var(--ink)] group-hover:underline truncate">
                  {ch.label}
                </div>
                <div className="text-[11px] text-[var(--muted)] truncate mt-0.5">{ch.sub}</div>
              </button>

              <div className="mt-3.5 flex items-center gap-2.5">
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={state.volume}
                  aria-label={`${ch.label} ses düzeyi`}
                  onChange={(e) => onVolumeChange(ch.id, parseFloat(e.target.value))}
                  className={`tactile-slider ${on ? 'active-slider' : ''}`}
                />
                <span className="font-mono-num w-8 text-right text-[11px] text-[var(--muted)]">
                  {Math.round(state.volume * 100)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
