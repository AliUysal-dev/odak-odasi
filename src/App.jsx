import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun, SlidersHorizontal, Maximize2, Minimize2, CheckCircle2 } from 'lucide-react';
import FocusDial from './components/FocusDial';
import AmbientMixer from './components/AmbientMixer';
import TaskQueue from './components/TaskQueue';
import FocusStats from './components/FocusStats';
import SettingsModal from './components/SettingsModal';
import {
  loadAppState,
  saveAppState,
  createInitialState,
  formatDateISO,
} from './utils/storage';
import { ambientEngine } from './utils/ambientEngine';

function getModeSeconds(mode, settings) {
  if (mode === 'shortBreak') return settings.shortBreakMinutes * 60;
  if (mode === 'longBreak') return settings.longBreakMinutes * 60;
  return settings.focusMinutes * 60;
}

export default function App() {
  const [state, setState] = useState(() => loadAppState());
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(() => getModeSeconds('focus', loadAppState().settings));
  const [isRunning, setIsRunning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [focusCycleCount, setFocusCycleCount] = useState(0);

  const totalSeconds = getModeSeconds(mode, state.settings);
  const activeTask = state.tasks.find((t) => t.id === state.activeTaskId && !t.done) || null;

  useEffect(() => {
    saveAppState(state);
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
  }, [state]);

  useEffect(() => {
    ambientEngine.syncChannels(state.ambient, muted);
  }, [state.ambient, muted]);

  useEffect(() => {
    if (!isRunning) {
      document.title = 'OdakOdası — Minimalist Çalışma ve Pomodoro Masası';
      return;
    }
    const m = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const s = String(secondsLeft % 60).padStart(2, '0');
    document.title = `${m}:${s} · ${mode === 'focus' ? 'Odak' : 'Mola'} — OdakOdası`;
  }, [secondsLeft, isRunning, mode]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(window.__odakToastTimer);
    window.__odakToastTimer = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const completeCurrentBlock = useCallback(() => {
    setIsRunning(false);
    if (state.settings.soundAlert) {
      ambientEngine.playChime();
    }

    if (mode === 'focus') {
      const now = new Date();
      const completedAt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const durationMinutes = state.settings.focusMinutes;

      setState((prev) => {
        const currentTask = prev.tasks.find((t) => t.id === prev.activeTaskId && !t.done);
        const updatedTasks = currentTask
          ? prev.tasks.map((t) =>
              t.id === currentTask.id
                ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
                : t
            )
          : prev.tasks;

        const newSession = {
          id: `sess-${Date.now()}`,
          date: formatDateISO(now),
          completedAt,
          durationMinutes,
          mode: 'focus',
          taskTitle: currentTask ? currentTask.title : 'Serbest Odak',
        };

        return {
          ...prev,
          tasks: updatedTasks,
          sessions: [...prev.sessions, newSession],
        };
      });

      const nextCycle = focusCycleCount + 1;
      setFocusCycleCount(nextCycle);
      const nextMode = nextCycle % 4 === 0 ? 'longBreak' : 'shortBreak';
      setMode(nextMode);
      setSecondsLeft(getModeSeconds(nextMode, state.settings));
      showToast(
        nextMode === 'longBreak'
          ? `${durationMinutes} dk kaydedildi — uzun mola zamanı.`
          : `${durationMinutes} dk kaydedildi — kısa mola hazır.`
      );
    } else {
      setMode('focus');
      setSecondsLeft(getModeSeconds('focus', state.settings));
      showToast('Mola bitti — yeni odak oturumuna hazırsınız.');
    }
  }, [mode, state.settings, focusCycleCount, showToast]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          window.setTimeout(() => completeCurrentBlock(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, completeCurrentBlock]);

  const handleSelectMode = useCallback(
    (nextMode) => {
      setIsRunning(false);
      setMode(nextMode);
      setSecondsLeft(getModeSeconds(nextMode, state.settings));
    },
    [state.settings]
  );

  const handleReset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(getModeSeconds(mode, state.settings));
  }, [mode, state.settings]);

  const handleToggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (settingsOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsRunning((r) => !r);
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
      } else if (e.key === '1') {
        handleSelectMode('focus');
      } else if (e.key === '2') {
        handleSelectMode('shortBreak');
      } else if (e.key === '3') {
        handleSelectMode('longBreak');
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((m) => !m);
      } else if (e.key === 'd' || e.key === 'D') {
        handleToggleTheme();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, handleReset, handleSelectMode, handleToggleTheme]);

  const handleToggleChannel = (chId) => {
    if (muted) setMuted(false);
    setState((prev) => ({
      ...prev,
      ambient: {
        ...prev.ambient,
        [chId]: {
          ...prev.ambient[chId],
          enabled: !prev.ambient[chId].enabled,
        },
      },
    }));
  };

  const handleVolumeChange = (chId, volume) => {
    setState((prev) => ({
      ...prev,
      ambient: {
        ...prev.ambient,
        [chId]: { ...prev.ambient[chId], volume, enabled: true },
      },
    }));
  };

  const handleAddTask = ({ title, tag, estimatedPomodoros }) => {
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      tag,
      estimatedPomodoros,
      completedPomodoros: 0,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      activeTaskId: prev.activeTaskId || newTask.id,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  const handleToggleDone = (taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  };

  const handleDeleteTask = (taskId) => {
    setState((prev) => ({
      ...prev,
      activeTaskId: prev.activeTaskId === taskId ? null : prev.activeTaskId,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleSaveSettings = (nextSettings) => {
    setState((prev) => ({ ...prev, settings: nextSettings }));
    setIsRunning(false);
    setSecondsLeft(getModeSeconds(mode, nextSettings));
    showToast('Ayarlar kaydedildi.');
  };

  const handleResetAll = () => {
    const fresh = createInitialState();
    setState(fresh);
    setMode('focus');
    setIsRunning(false);
    setSecondsLeft(fresh.settings.focusMinutes * 60);
    showToast('Örnek veriler sıfırlandı.');
  };

  const todayLabel = new Intl.DateTimeFormat('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <div className="min-h-screen flex flex-col">
      {/* First keyboard stop: skip link */}
      <a href="#main-content" className="skip-link">
        İçeriğe atla
      </a>

      {/* Top instrument bar */}
      <header className="border-b border-[var(--line)] bg-[var(--surface)]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-[1220px] items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--ink)] text-[var(--surface)]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeOpacity="0.28" strokeWidth="2.2" />
                <path d="M12 4 A8 8 0 1 1 5.07 16" stroke="#D94E28" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="12" cy="12" r="1.8" fill="currentColor" />
              </svg>
            </span>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[var(--ink)] leading-none">
                OdakOdası
              </h1>
              <p className="text-[11px] text-[var(--muted)] mt-1 capitalize">{todayLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZenMode((z) => !z)}
              title={zenMode ? 'Tam Masa' : 'Zen Modu'}
              className={`btn-tactile inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-medium cursor-pointer ${
                zenMode
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--surface)] hover:bg-[var(--muted)]'
                  : 'border-[var(--line)] bg-[var(--ground)] text-[var(--ink)]'
              }`}
            >
              {zenMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span className="sr-only sm:not-sr-only">{zenMode ? 'Tam Masa' : 'Zen Modu'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Ayarlar"
              className="btn-tactile inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--ground)] px-2.5 sm:px-3 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only">Ayarlar</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={state.settings.theme === 'dark' ? 'Açık masaya geç' : 'Gece masasına geç'}
              title="Tema değiştir (D)"
              className="btn-tactile flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--ground)] text-[var(--ink)] cursor-pointer"
            >
              {state.settings.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main equal-edge workspace */}
      <main id="main-content" className="mx-auto w-full max-w-[1220px] flex-1 px-4 sm:px-6 lg:px-8 py-5 desk-enter">
        <div
          className={`grid gap-5 ${
            zenMode ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-1 lg:grid-cols-12 items-start'
          }`}
        >
          <div className={`${zenMode ? 'space-y-5' : 'lg:col-span-7 space-y-5'}`}>
            <FocusDial
              mode={mode}
              secondsLeft={secondsLeft}
              totalSeconds={totalSeconds}
              isRunning={isRunning}
              activeTask={activeTask}
              onSelectMode={handleSelectMode}
              onToggleRun={() => setIsRunning((r) => !r)}
              onReset={handleReset}
              onSkip={completeCurrentBlock}
              zenMode={zenMode}
            />

            <AmbientMixer
              ambient={state.ambient}
              muted={muted}
              onToggleChannel={handleToggleChannel}
              onVolumeChange={handleVolumeChange}
              onToggleMute={() => setMuted((m) => !m)}
            />
          </div>

          {!zenMode && (
            <div className="lg:col-span-5 space-y-5">
              <TaskQueue
                tasks={state.tasks}
                activeTaskId={state.activeTaskId}
                onAddTask={handleAddTask}
                onToggleDone={handleToggleDone}
                onSelectActive={(id) => setState((prev) => ({ ...prev, activeTaskId: id }))}
                onDeleteTask={handleDeleteTask}
              />

              <FocusStats
                sessions={state.sessions}
                dailyGoalMinutes={state.settings.dailyGoalMinutes}
              />
            </div>
          )}
        </div>
      </main>

      {/* Clean human footer (zero dev jargon) */}
      <footer className="border-t border-[var(--line)] py-4">
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs text-[var(--muted)]">
          <span>OdakOdası · Verileriniz yalnızca bu cihazda saklanır.</span>
          <span>Sakin ve odaklı çalışma masası</span>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-[var(--ink)] px-4 py-3 text-xs font-medium text-[var(--surface)] shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-[var(--signal)]" />
          <span>{toast}</span>
        </div>
      )}

      <SettingsModal
        open={settingsOpen}
        settings={state.settings}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
        onResetAll={handleResetAll}
      />
    </div>
  );
}
