export const STORAGE_KEY = 'odak_odasi_v2';

export const TAG_OPTIONS = ['İş', 'Çalışma', 'Okuma', 'Yazı', 'Günlük'];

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
        title: 'Haftalık sunum taslağını tamamla',
        tag: 'İş',
        estimatedPomodoros: 3,
        completedPomodoros: 1,
        done: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-2',
        title: '20 sayfa kitap oku',
        tag: 'Okuma',
        estimatedPomodoros: 2,
        completedPomodoros: 0,
        done: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-3',
        title: 'Bekleyen e-postaları yanıtla',
        tag: 'Günlük',
        estimatedPomodoros: 1,
        completedPomodoros: 0,
        done: false,
        createdAt: new Date().toISOString(),
      },
    ],
    sessions: [
      { id: 's-1', date: days[0].iso, completedAt: '10:30', durationMinutes: 50, mode: 'focus', taskTitle: 'İngilizce çalışma' },
      { id: 's-2', date: days[1].iso, completedAt: '14:15', durationMinutes: 75, mode: 'focus', taskTitle: 'Ders notlarını düzenle' },
      { id: 's-3', date: days[2].iso, completedAt: '11:00', durationMinutes: 50, mode: 'focus', taskTitle: 'Kitap okuma' },
      { id: 's-4', date: days[3].iso, completedAt: '16:40', durationMinutes: 100, mode: 'focus', taskTitle: 'Proje hazırlığı' },
      { id: 's-5', date: days[4].iso, completedAt: '13:20', durationMinutes: 75, mode: 'focus', taskTitle: 'Makale özeti çıkar' },
      { id: 's-6', date: days[5].iso, completedAt: '15:10', durationMinutes: 50, mode: 'focus', taskTitle: 'Haftalık planlama' },
      { id: 's-7', date: days[6].iso, completedAt: '09:45', durationMinutes: 25, mode: 'focus', taskTitle: 'Haftalık sunum taslağını tamamla' },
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
    const fallback = createInitialState();
    if (!raw) {
      // Preserve theme choice if user previously used v1
      const legacy = localStorage.getItem('odak_odasi_v1');
      if (legacy) {
        const lp = JSON.parse(legacy);
        if (lp?.settings?.theme) fallback.settings.theme = lp.settings.theme;
      }
      return fallback;
    }
    const parsed = JSON.parse(raw);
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
