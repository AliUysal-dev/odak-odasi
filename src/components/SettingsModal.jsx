import { useEffect, useState } from 'react';
import { X, Bell, RotateCcw } from 'lucide-react';
import { ambientEngine } from '../utils/ambientEngine';

export default function SettingsModal({ open, settings, onClose, onSave, onResetAll }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      focusMinutes: Math.max(5, Math.min(90, Number(form.focusMinutes) || 25)),
      shortBreakMinutes: Math.max(1, Math.min(30, Number(form.shortBreakMinutes) || 5)),
      longBreakMinutes: Math.max(5, Math.min(45, Number(form.longBreakMinutes) || 15)),
      dailyGoalMinutes: Math.max(25, Math.min(480, Number(form.dailyGoalMinutes) || 100)),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="text-base font-semibold text-[var(--ink)]">
            Çalışma Masası Ayarları
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ayarları kapat"
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--well)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { key: 'focusMinutes', label: 'Odak (dk)' },
              { key: 'shortBreakMinutes', label: 'Kısa Mola' },
              { key: 'longBreakMinutes', label: 'Uzun Mola' },
            ].map((item) => (
              <label key={item.key} className="block text-xs text-[var(--muted)]">
                <span>{item.label}</span>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={form[item.key]}
                  onChange={(e) => setForm({ ...form, [item.key]: e.target.value })}
                  className="font-mono-num mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--ground)] px-3 py-2 text-sm text-[var(--ink)]"
                />
              </label>
            ))}
          </div>

          <label className="block text-xs text-[var(--muted)]">
            <span>Günlük Odak Hedefi (dakika)</span>
            <input
              type="number"
              min="25"
              max="480"
              step="5"
              value={form.dailyGoalMinutes}
              onChange={(e) => setForm({ ...form, dailyGoalMinutes: e.target.value })}
              className="font-mono-num mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--ground)] px-3 py-2 text-sm text-[var(--ink)]"
            />
          </label>

          <div className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--ground)] px-3.5 py-3">
            <label className="flex items-center gap-2.5 text-sm text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={form.soundAlert}
                onChange={(e) => setForm({ ...form, soundAlert: e.target.checked })}
                className="h-4 w-4 accent-[var(--signal)]"
              />
              <span>Oturum bitiş zili</span>
            </label>
            <button
              type="button"
              onClick={() => ambientEngine.playChime()}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Bell className="h-3.5 w-3.5" /> Test
            </button>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--line)]">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--signal)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Örnek Verileri Sıfırla
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--well)] cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[var(--signal)] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
