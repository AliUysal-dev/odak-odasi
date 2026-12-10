import { Play, Pause, RotateCcw, SkipForward, Target } from 'lucide-react';
import SpotlightCard from './reactbits/SpotlightCard';

const MODES = [
  { id: 'focus', label: 'Derin Odak', keyHint: '1' },
  { id: 'shortBreak', label: 'Kısa Mola', keyHint: '2' },
  { id: 'longBreak', label: 'Uzun Mola', keyHint: '3' },
];

export default function FocusDial({
  mode,
  secondsLeft,
  totalSeconds,
  isRunning,
  activeTask,
  onSelectMode,
  onToggleRun,
  onReset,
  onSkip,
  zenMode,
}) {
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;

  const isFocus = mode === 'focus';
  const accentColor = isFocus ? 'var(--signal)' : 'var(--calm)';
  const accentSoft = isFocus ? 'var(--signal-soft)' : 'var(--calm-soft)';

  // SVG Dial geometry
  const size = 276;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const angle = (i * 6 - 90) * (Math.PI / 180);
    const isMajor = i % 5 === 0;
    const rInner = isMajor ? 120 : 124;
    const rOuter = 131;
    return {
      x1: cx + rInner * Math.cos(angle),
      y1: cy + rInner * Math.sin(angle),
      x2: cx + rOuter * Math.cos(angle),
      y2: cy + rOuter * Math.sin(angle),
      isMajor,
      passed: i / 60 <= progress && progress > 0,
    };
  });

  return (
    <SpotlightCard className={`p-5 sm:p-6 ${zenMode ? 'max-w-xl mx-auto' : ''}`}>
      {/* Mode selector segmented control */}
      <div
        role="tablist"
        aria-label="Zamanlayıcı modu"
        className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--well)] p-1.5"
      >
        {MODES.map((m) => {
          const selected = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelectMode(m.id)}
              className={`flex items-center justify-center gap-2 rounded-[9px] px-3 py-2 text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer active:translate-y-[1px] ${
                selected
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{m.label}</span>
              <span className="hidden sm:inline-block font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-[var(--well)] text-[var(--muted)]">
                {m.keyHint}
              </span>
            </button>
          );
        })}
      </div>

      {/* Braun-inspired 60-tick Precision Dial */}
      <div className="mt-5 mb-5 flex flex-col items-center">
        <div className="relative flex items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="w-[248px] h-[248px] sm:w-[276px] sm:h-[276px] select-none"
            aria-hidden="true"
          >
            {/* 60 mechanical tick marks */}
            {ticks.map((t, idx) => (
              <line
                key={idx}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.passed ? accentColor : 'var(--line)'}
                strokeWidth={t.isMajor ? 2 : 1.2}
                strokeLinecap="round"
                opacity={t.passed ? 0.9 : t.isMajor ? 1 : 0.7}
              />
            ))}

            {/* Base subtle track */}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke="var(--well)"
              strokeWidth="6"
            />

            {/* Smooth progress arc */}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={accentColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${cx} ${cy})`}
              className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
            />
          </svg>

          {/* Center precision readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
              style={{ backgroundColor: accentSoft, color: accentColor }}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isRunning ? 'animate-pulse' : ''}`}
                style={{ backgroundColor: accentColor }}
              />
              {isRunning
                ? isFocus
                  ? 'Odak Aktif'
                  : 'Mola Akıyor'
                : isFocus
                  ? 'Hazır'
                  : 'Dinlenme'}
            </span>

            <div
              role="timer"
              aria-live="off"
              className="font-mono-num mt-1.5 text-[52px] sm:text-[60px] font-semibold leading-none tracking-tight text-[var(--ink)]"
            >
              {mins}:{secs}
            </div>

            <div className="mt-2 font-mono-num text-xs text-[var(--muted)]">
              %{Math.round(progress * 100)} tamamlandı
            </div>
          </div>
        </div>

        {/* Active pinned task pill */}
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--ground)] px-3.5 py-2 max-w-full">
          <Target className="h-3.5 w-3.5 shrink-0" style={{ color: accentColor }} />
          <span className="truncate text-xs sm:text-sm font-medium text-[var(--ink)]">
            {activeTask ? activeTask.title : 'Serbest odak oturumu (sağdan görev seçebilirsiniz)'}
          </span>
          {activeTask && (
            <span className="font-mono-num shrink-0 rounded-md bg-[var(--well)] px-1.5 py-0.5 text-[11px] text-[var(--muted)]">
              {activeTask.completedPomodoros}/{activeTask.estimatedPomodoros}
            </span>
          )}
        </div>
      </div>

      {/* Tactile hardware-inspired controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReset}
          aria-label="Zamanlayıcıyı sıfırla"
          title="Sıfırla (R)"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-all duration-150 hover:border-[var(--ink)] hover:text-[var(--ink)] active:translate-y-[1px] cursor-pointer"
        >
          <RotateCcw className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          onClick={onToggleRun}
          className="flex h-12 min-w-[152px] items-center justify-center gap-2 rounded-xl px-7 text-sm font-semibold whitespace-nowrap text-white transition-all duration-150 active:translate-y-[1px] cursor-pointer shadow-xs"
          style={{
            backgroundColor: isRunning ? 'var(--ink)' : accentColor,
            color: isRunning ? 'var(--surface)' : '#FFFFFF',
          }}
        >
          {isRunning ? <Pause className="h-4 w-4 shrink-0" /> : <Play className="h-4 w-4 shrink-0 fill-current" />}
          <span>{isRunning ? 'Duraklat' : 'Başlat'}</span>
        </button>

        <button
          type="button"
          onClick={onSkip}
          aria-label="Mevcut oturumu tamamla ve sonraki aşamaya geç"
          title="Oturumu tamamla / Geç"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-all duration-150 hover:border-[var(--ink)] hover:text-[var(--ink)] active:translate-y-[1px] cursor-pointer"
        >
          <SkipForward className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Quiet keyboard legend */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[var(--muted)]">
        <span>
          <kbd className="font-mono-num rounded bg-[var(--well)] px-1.5 py-0.5 text-[10px] text-[var(--ink)]">Space</kbd> Başlat/Duraklat
        </span>
        <span>
          <kbd className="font-mono-num rounded bg-[var(--well)] px-1.5 py-0.5 text-[10px] text-[var(--ink)]">R</kbd> Sıfırla
        </span>
        <span>
          <kbd className="font-mono-num rounded bg-[var(--well)] px-1.5 py-0.5 text-[10px] text-[var(--ink)]">M</kbd> Sesi Kıs
        </span>
        <span>
          <kbd className="font-mono-num rounded bg-[var(--well)] px-1.5 py-0.5 text-[10px] text-[var(--ink)]">D</kbd> Masa Teması
        </span>
      </div>
    </SpotlightCard>
  );
}
