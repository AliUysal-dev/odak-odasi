import { useState } from 'react';
import { Download, Flame } from 'lucide-react';
import CountUp from './reactbits/CountUp';
import { formatDateISO, getLast7Days, exportSessionsToCSV } from '../utils/storage';

export default function FocusStats({ sessions, dailyGoalMinutes }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const todayISO = formatDateISO();
  const days = getLast7Days();

  const todaySessions = sessions.filter((s) => s.date === todayISO);
  const todayMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, dailyGoalMinutes)) * 100));

  const dailyTotals = days.map((d) => {
    const mins = sessions
      .filter((s) => s.date === d.iso)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    return { ...d, mins };
  });

  const maxDayMins = Math.max(dailyGoalMinutes, ...dailyTotals.map((d) => d.mins), 50);

  // Consecutive active day streak
  let streak = 0;
  for (let i = dailyTotals.length - 1; i >= 0; i--) {
    if (dailyTotals[i].mins > 0) streak++;
    else break;
  }

  const recentLogs = [...sessions].slice(-4).reverse();

  return (
    <section
      aria-label="Odak istatistikleri"
      className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 transition-colors duration-200"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[var(--ink)]">
            7 Günlük Odak Özeti
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Günlük hedef: <span className="font-mono-num font-medium">{dailyGoalMinutes} dk</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportSessionsToCSV(sessions)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--ground)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-all duration-150 hover:border-[var(--ink)] active:translate-y-[1px] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>CSV</span>
        </button>
      </div>

      {/* 3 compact stat tiles powered by React Bits CountUp */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--ground)] p-3">
          <div className="text-[11px] font-medium text-[var(--muted)]">Bugün</div>
          <div className="mt-1 text-xl font-semibold text-[var(--ink)]">
            <CountUp to={todayMinutes} suffix=" dk" />
          </div>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--ground)] p-3">
          <div className="text-[11px] font-medium text-[var(--muted)]">Hedef</div>
          <div className="mt-1 text-xl font-semibold" style={{ color: goalPct >= 100 ? 'var(--calm)' : 'var(--signal)' }}>
            <CountUp to={goalPct} suffix="%" />
          </div>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--ground)] p-3">
          <div className="flex items-center gap-1 text-[11px] font-medium text-[var(--muted)]">
            <Flame className="h-3 w-3 text-[var(--signal)]" /> Seri
          </div>
          <div className="mt-1 text-xl font-semibold text-[var(--ink)]">
            <CountUp to={streak} suffix=" gün" />
          </div>
        </div>
      </div>

      {/* 7-day SVG bar chart */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--muted)]">
          <span>Son 7 gün dağılımı</span>
          <span className="font-mono-num font-medium text-[var(--ink)]">
            {hoveredIdx !== null
              ? `${dailyTotals[hoveredIdx].label}: ${dailyTotals[hoveredIdx].mins} dk`
              : `Toplam ${dailyTotals.reduce((a, b) => a + b.mins, 0)} dk`}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-[96px] rounded-xl bg-[var(--ground)] border border-[var(--line)] px-3 pt-4 pb-2">
          {dailyTotals.map((d, idx) => {
            const hPct = Math.max(8, Math.round((d.mins / maxDayMins) * 100));
            const isGoalMet = d.mins >= dailyGoalMinutes;
            return (
              <div
                key={d.iso}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex flex-col items-center justify-end h-full gap-1.5 cursor-default"
              >
                <div className="relative w-full flex-1 flex items-end justify-center">
                  <div
                    className="w-full max-w-[26px] rounded-t-md transition-all duration-200"
                    style={{
                      height: `${d.mins === 0 ? 6 : hPct}%`,
                      backgroundColor: d.isToday
                        ? 'var(--signal)'
                        : isGoalMet
                          ? 'var(--calm)'
                          : 'var(--ink)',
                      opacity: hoveredIdx === null || hoveredIdx === idx ? (d.mins === 0 ? 0.2 : 0.9) : 0.4,
                    }}
                  />
                </div>
                <span
                  className={`font-mono-num text-[10px] ${
                    d.isToday ? 'font-semibold text-[var(--signal)]' : 'text-[var(--muted)]'
                  }`}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact recent session history */}
      <div className="mt-4 pt-3.5 border-t border-[var(--line)]">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
          Son Kayıtlar
        </div>
        <ul className="space-y-1.5">
          {recentLogs.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate text-[var(--ink)]">{s.taskTitle || 'Serbest Odak'}</span>
              <span className="font-mono-num shrink-0 text-[11px] text-[var(--muted)]">
                {s.durationMinutes} dk · {s.completedAt}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
