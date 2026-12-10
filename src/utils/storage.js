export const STORAGE_KEY = 'odak_odasi_v1';

export const TAG_OPTIONS = ['Tasarım', 'Kodlama', 'Yazı', 'Okuma', 'Planlama'];

export function formatDateISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLast7Days() {
  const days = [];
  const trDays = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    days.push({
      iso: formatDateISO(dt),
      label: trDays[dt.getDay()],
      isToday: i === 0,
    });
  }
  return days;
}

export function createInitialState() {
  const days = getLast7Days();
  return {
    settings: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      dailyGoalMinutes: 100,
      soundAlert: true,
      theme: 'light',
    },
    activeTaskId: 'task-1',
    tasks: [
      {
        id: 'task-1',
        title: 'Bileşen tipografisi ve kontrast kontrolü',
        tag: 'Tasarım',
        estimatedPomodoros: 3,
        completedPomodoros: 1,
        done: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-2',
        title: 'LocalStorage veri şeması ve CSV dışa aktarım',
        tag: 'Kodlama',
        estimatedPomodoros: 2,
        completedPomodoros: 0,
        done: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-3',
        title: 'README dokümantasyonu ve canlı yayın kontrolü',
        tag: 'Yazı',
        estimatedPomodoros: 2,
        completedPomodoros: 0,
        done: false,
        createdAt: new Date().toISOString(),
      },
    ],
    sessions: [
      { id: 's-1', date: days[0].iso, completedAt: '10:30', durationMinutes: 50, mode: 'focus', taskTitle: 'Araştırma notları' },
      { id: 's-2', date: days[1].iso, completedAt: '14:15', durationMinutes: 75, mode: 'focus', taskTitle: 'Tasarım sistemi tokenları' },
      { id: 's-3', date: days[2].iso, completedAt: '11:00', durationMinutes: 50, mode: 'focus', taskTitle: 'Ekran wireframe taslağı' },
      { id: 's-4', date: days[3].iso, completedAt: '16:40', durationMinutes: 100, mode: 'focus', taskTitle: 'React bileşen geliştirme' },
      { id: 's-5', date: days[4].iso, completedAt: '13:20', durationMinutes: 75, mode: 'focus', taskTitle: 'Web Audio ses mikseri' },
      { id: 's-6', date: days[5].iso, completedAt: '15:10', durationMinutes: 50, mode: 'focus', taskTitle: 'Erişilebilirlik testleri' },
      { id: 's-7', date: days[6].iso, completedAt: '09:45', durationMinutes: 25, mode: 'focus', taskTitle: 'Bileşen tipografisi ve kontrast kontrolü' },
    ],
    ambient: {
      rain: { enabled: false, volume: 0.45 },
      brown: { enabled: false, volume: 0.35 },
      room: { enabled: false, volume: 0.3 },
    },
  };
}

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const fallback = createInitialState();
    return {
      settings: { ...fallback.settings, ...(parsed.settings || {}) },
      activeTaskId: parsed.activeTaskId ?? null,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : fallback.sessions,
      ambient: {
        rain: { ...fallback.ambient.rain, ...(parsed.ambient?.rain || {}) },
        brown: { ...fallback.ambient.brown, ...(parsed.ambient?.brown || {}) },
        room: { ...fallback.ambient.room, ...(parsed.ambient?.room || {}) },
      },
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted private windows
  }
}

export function exportSessionsToCSV(sessions) {
  const header = ['Tarih', 'Saat', 'Süre (dk)', 'Görev'];
  const rows = sessions.map((s) => [
    s.date,
    s.completedAt,
    String(s.durationMinutes),
    `"${String(s.taskTitle || 'Serbest Odak').replace(/"/g, '""')}"`,
  ]);
  const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `odak-odasi-kayitlar-${formatDateISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
