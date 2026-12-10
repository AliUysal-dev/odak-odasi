import { useState } from 'react';
import { Plus, Minus, Check, Trash2, Target } from 'lucide-react';
import { TAG_OPTIONS } from '../utils/storage';

export default function TaskQueue({
  tasks,
  activeTaskId,
  onAddTask,
  onToggleDone,
  onSelectActive,
  onDeleteTask,
}) {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState(TAG_OPTIONS[0]);
  const [est, setEst] = useState(2);
  const [filter, setFilter] = useState('all');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask({ title: trimmed, tag, estimatedPomodoros: est });
    setTitle('');
  };

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.done).length;
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <section
      aria-label="Yapılacaklar"
      className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 transition-colors duration-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[var(--ink)]">
            Yapılacaklar
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            {activeCount} aktif · {doneCount} tamamlandı
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[var(--well)] p-1 text-xs">
          {[
            { id: 'all', label: 'Tümü' },
            { id: 'active', label: 'Aktif' },
            { id: 'done', label: 'Biten' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`tab-tactile rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                filter === f.id
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:bg-[var(--surface)]/70 hover:text-[var(--ink)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add new task form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ne üzerinde çalışacaksınız?"
            maxLength={90}
            aria-label="Yeni görev"
            className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--ground)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--ink)]"
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="btn-primary flex items-center justify-center gap-1.5 rounded-xl bg-[var(--ink)] px-4 py-2.5 text-xs font-semibold text-[var(--surface)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            <span>Ekle</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {TAG_OPTIONS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTag(t)}
                className={`tab-tactile rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  tag === t
                    ? 'bg-[var(--signal-soft)] text-[var(--signal)] border border-[var(--signal)]'
                    : 'bg-[var(--well)] text-[var(--muted)] border border-transparent hover:text-[var(--ink)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Custom tactile Braun stepper instead of raw native select */}
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
            <span>Hedef oturum:</span>
            <div className="inline-flex items-center rounded-lg border border-[var(--line)] bg-[var(--ground)] p-0.5">
              <button
                type="button"
                aria-label="Hedef oturumu azalt"
                onClick={() => setEst((v) => Math.max(1, v - 1))}
                className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink)] hover:bg-[var(--well)] cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="font-mono-num w-6 text-center text-xs font-semibold text-[var(--ink)]">
                {est}
              </span>
              <button
                type="button"
                aria-label="Hedef oturumu artır"
                onClick={() => setEst((v) => Math.min(8, v + 1))}
                className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink)] hover:bg-[var(--well)] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Task list */}
      <ul className="mt-4 space-y-2 max-h-[300px] overflow-y-auto pr-0.5">
        {filtered.length === 0 ? (
          <li className="rounded-xl border border-dashed border-[var(--line)] py-7 text-center text-xs text-[var(--muted)]">
            Bu listede görev yok.
          </li>
        ) : (
          filtered.map((task) => {
            const isActive = task.id === activeTaskId;
            return (
              <li
                key={task.id}
                className={`group flex items-start gap-2.5 rounded-xl border p-3 transition-all duration-150 ${
                  isActive
                    ? 'border-[var(--signal)] bg-[var(--signal-soft)]'
                    : 'border-[var(--line)] bg-[var(--ground)] hover:border-[var(--muted)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleDone(task.id)}
                  aria-label={task.done ? `${task.title} görevini tekrar aç` : `${task.title} görevini tamamla`}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-all cursor-pointer ${
                    task.done
                      ? 'border-[var(--calm)] bg-[var(--calm)] text-white'
                      : 'border-[var(--muted)] bg-[var(--surface)] hover:border-[var(--ink)] hover:bg-[var(--well)]'
                  }`}
                >
                  {task.done && <Check className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectActive(task.id)}
                  className="flex-1 text-left cursor-pointer min-w-0 pt-0.5"
                >
                  <div
                    className={`text-sm font-medium leading-snug ${
                      task.done ? 'line-through text-[var(--muted)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    {task.title}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-medium text-[var(--muted)] border border-[var(--line)]">
                      {task.tag}
                    </span>
                    <span className="font-mono-num text-[var(--muted)]">
                      {task.completedPomodoros}/{task.estimatedPomodoros} oturum
                    </span>
                    {isActive && !task.done && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--signal)]">
                        <Target className="h-3 w-3" /> Seçili görev
                      </span>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`${task.title} görevini sil`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] opacity-75 transition-colors hover:bg-[var(--surface)] hover:text-[var(--signal)] hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
