# DESIGN.md — OdakOdası Tasarım Sistemi ve Mimari Planı
*Referans Alınan Yöntemler: `VoltAgent/awesome-design-md` · `Leonxlnx/taste-skill` · `pbakaus/impeccable` · `juliobsz/skills` (`/awwwards`, `/jury`) · `DavidHDev/react-bits`*

---

## 1. Concept Card (Awwwards / Taste Skill Çekirdeği)
* **Idea:** Derin çalışma için tasarlanmış, taktil dairesel zamanlayıcı, çevrimdışı Web Audio ortam sesi mikseri, görev kuyruğu ve 7 günlük odak kaydını tek çalışma masasında birleştiren minimalist web uygulaması.
* **Mode (`Impeccable`):** **Operate** — Sürekli kullanılan bir odak aracında gösteriş yerine hassasiyet, taranabilirlik ve sakin denge önceliklidir.
* **Metaphor:** Dieter Rams / Braun masaüstü hassas saati ve sıcak mimari çizim kâğıdı.
* **Signature Moment:** 60 dakikalık ince çentikli SVG hassas kadran + `tabular-nums` monospaced sayaç + gerçek zamanlı Web Audio API prosedürel ortam sesi mikseri (Yağmur, Kahverengi Gürültü, Sıcak Oda Tonu) ve ses açıkken nefes alan canlı akustik çubuk göstergesi.
* **Motion Verb:** *"Hassas bir mekanik anahtar gibi tıkla ve otur"* — `150–260ms` keskin ease-out geçişler, basıldığında `1px` taktil tepki, `prefers-reduced-motion` uyumu.
* **Screenshot Frame:** Ortada sıcak kâğıt zemin üzerinde 60 çentikli Braun vermilyon kadran, sağda aktif görev kuyruğu ve altta canlı akustik çubuklu ortam mikseri.

---

## 2. Renk Sistemi (Sıfır Jenerik Mor/Neon Gradyan)

| Rol | Açık Masa (`light`) | Gece Masası (`dark`) | Kullanım |
| :--- | :---: | :---: | :--- |
| **Ground (Zemin)** | `#F4F1EA` | `#141413` | Sıcak mimari kâğıt / mat antrasit masa zemini |
| **Surface (Kart)** | `#FFFFFF` | `#1C1D1B` | Ana enstrüman ve görev kartları |
| **Well (İç Yuva)** | `#EAE5DC` | `#242623` | Mod seçici, pasif kontrol yuvaları, klavye rozetleri |
| **Ink (Ana Metin)** | `#161614` | `#F2EFE9` | Yüksek kontrastlı okuma ve kadran rakamları |
| **Muted (İkincil)** | `#66645E` | `#949188` | Etiketler, zaman damgaları, yardımcı açıklamalar |
| **Line (Çizgi)** | `#DDD8CE` | `#2E302C` | 1px mimari ızgara sınırları |
| **Signal (Odak)** | `#D94E28` | `#E86540` | Braun vermilyon: Başlat düğmesi, odak yayı, aktif durum |
| **Calm (Mola)** | `#2A5C48` | `#498C70` | Çam yeşili: Kısa/uzun mola modu ve tamamlanan hedefler |

---

## 3. Tipografi ve Aralık Kuralları
* **Başlık ve Arayüz:** `Plus Jakarta Sans` (400, 500, 600, 700) — net, geometrik ve yüksek Türkçe karakter okunabilirliği.
* **Zamanlayıcı, Sayaçlar ve Kısayollar:** `IBM Plex Mono` (400, 500, 600) + `font-variant-numeric: tabular-nums` (saniye akarken sıfır yatay titreme).
* **Köşe Yarıçapı Kuralı:** Dış kartlar `16px`, iç kontrol/düğmeler `10px`, küçük rozetler `6px`.
* **Izgara ve Responsive:** Masaüstünde (`≥1024px`) `max-w-[1220px]` eşit kenar boşluklu 12 sütunlu asimetrik enstrüman düzeni (sol 7 sütun: kadran + ses mikseri, sağ 5 sütun: görev kuyruğu + 7 günlük odak analizi). Mobilde (`390px`) kadranın ilk ekranda tam sığdığı temiz tek sütun akış.

---

## 4. Veri Modeli (`LocalStorage` — `odak_odasi_v1`)
Tüm veriler tarayıcı `LocalStorage` alanında tek sürümlü şema altında güvenle saklanır ve JSON/CSV olarak dışa aktarılabilir:

```json
{
  "settings": {
    "focusMinutes": 25,
    "shortBreakMinutes": 5,
    "longBreakMinutes": 15,
    "dailyGoalMinutes": 100,
    "soundAlert": true,
    "theme": "light"
  },
  "activeTaskId": "task-1",
  "tasks": [
    {
      "id": "task-1",
      "title": "Arayüz tipografi ve renk kontrastı kontrolü",
      "tag": "Tasarım",
      "estimatedPomodoros": 3,
      "completedPomodoros": 1,
      "done": false,
      "createdAt": "2026-12-10T09:00:00.000Z"
    }
  ],
  "sessions": [
    {
      "id": "sess-1",
      "date": "2026-12-10",
      "completedAt": "10:25",
      "durationMinutes": 25,
      "mode": "focus",
      "taskTitle": "Arayüz tipografi ve renk kontrastı kontrolü"
    }
  ],
  "ambient": {
    "rain": { "enabled": false, "volume": 0.45 },
    "brown": { "enabled": false, "volume": 0.35 },
    "room": { "enabled": false, "volume": 0.30 }
  }
}
```
