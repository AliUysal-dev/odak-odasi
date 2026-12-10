# OdakOdası — Minimalist Derin Çalışma ve Pomodoro Masası

**OdakOdası**, Dieter Rams / Braun masaüstü enstrüman estetiğinden esinlenerek geliştirilmiş; taktil 60 çentikli dairesel zamanlayıcı, çevrimdışı **Web Audio API** ortam sesi mikseri, görev kuyruğu ve `LocalStorage` tabanlı 7 günlük odak analizi sunan modern bir React web uygulamasıdır.

> **Eğitim Programı:** Software Persona — Web Geliştirme; Yapay Zeka Proje Yönergesi  
> **Eğitmen:** Onur Yalçın  
> **Canlı Demo (Vercel):** [https://odak-odasi.vercel.app](https://odak-odasi.vercel.app)  
> **GitHub Deposu:** [https://github.com/AliUysal-dev/odak-odasi](https://github.com/AliUysal-dev/odak-odasi)

---

## Ekran Görüntüleri

### Açık Çalışma Masası (1440×900)
![OdakOdası Açık Çalışma Masası](./docs/screenshot-desktop-light.png)

### Gece Çalışma Masası — Koyu Tema (1440×900)
![OdakOdası Gece Çalışma Masası](./docs/screenshot-desktop-dark.png)

### Mobil Görünüm (390×844)
![OdakOdası Mobil Görünüm](./docs/screenshot-mobile.png)

---

## Temel Özellikler

* **60 Çentikli Hassas Pomodoro Kadranı:** `Derin Odak` (25 dk), `Kısa Mola` (5 dk) ve `Uzun Mola` (15 dk) modları; `tabular-nums` monospaced geri sayım, tarayıcı sekmesinde canlı süre göstergesi ve tamamlanan oturumlarda otomatik mola geçişi.
* **Çevrimdışı Arka Plan Sesleri (Web Audio API):** Harici ses dosyası indirmeden tarayıcıda gerçek zamanlı sentezlenen 3 sakin ses katmanı (**Yağmur**, **Derin Uğultu**, **Sıcak Oda**), bağımsız ses düzeyi kaydırıcıları, canlı ses seviye göstergesi ve oturum bitiş zili.
* **Yapılacaklar & Görev Sabitleme:** Etiketli (`İş`, `Çalışma`, `Okuma`, `Yazı`, `Günlük`) ve oturum hedefli görev ekleme, aktif görevi kadrana sabitleme, filtreleme (`Tümü / Aktif / Biten`) ve otomatik oturum sayacı artışı.
* **Haftalık Odak Özeti & CSV Dışa Aktarım:** Günlük dakika, hedef yüzdesi, ardışık gün serisi, etkileşimli 7 günlük sütun grafiği, son çalışma kayıtları ve tek tıkla UTF-8 BOM **CSV dışa aktarım**.
* **Zen Modu, Gece Masası & Klavye Kısayolları:** `Space` (Başlat/Duraklat), `R` (Sıfırla), `1 / 2 / 3` (Mod), `M` (Sesi Kıs), `D` (Açık/Koyu Masa) ve klavye ile ilk odak durağında `"İçeriğe atla"` bağlantısı.
* **Tam Yerel Kayıt (`LocalStorage`):** Tüm görevler, oturum kayıtları, ayarlar, tema tercihi ve ses düzeyleri `odak_odasi_v2` anahtarıyla yalnızca tarayıcınızda kalıcı olarak saklanır.

---

## Kullanılan Teknolojiler

* **React 19** + **Vite 8**
* **Tailwind CSS v4** (`@tailwindcss/vite`)
* **Lucide React** (ikon seti)
* **Web Audio API** (prosedürel pembe/kahverengi gürültü ve oda tonu sentezi + canlı `AnalyserNode` görselleştirici)
* **LocalStorage API** (istemci tarafı kalıcı veri saklama + CSV dışa aktarım)
* **Fontlar (Self-Hosted WOFF2):** `@fontsource-variable/plus-jakarta-sans` & `@fontsource/ibm-plex-mono` (harici font gecikmesi olmadan hızlı LCP)

---

## Kurulum ve Yerel Çalıştırma

Ön koşul: **Node.js 20+**

```bash
# 1. Depoyu klonlayın
git clone https://github.com/AliUysal-dev/odak-odasi.git
cd odak-odasi

# 2. Bağımlılıkları kurun
npm install

# 3. Geliştirme sunucusunu başlatın
npm run dev

# 4. Production derlemesi ve önizleme
npm run build
npm run preview
```

---

## Yapay Zeka ve Açık Kaynak Repo Kullanım Özeti

Bu proje **Antigravity** ortamında yapay zeka destekli planlama, bileşen üretimi, hata ayıklama ve görsel doğrulama adımlarıyla geliştirilmiş; tasarım ve kalite standardı için şu açık kaynak GitHub repolarının yöntemlerinden yararlanılmıştır:

| Aşama | Kullanılan Yapay Zeka / Repo | Projeye Somut Katkısı |
| :--- | :--- | :--- |
| **1. Tasarım Sistemi & Planlama** | [`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md) | Proje kökünde renk tokenları, tipografi, köşe yarıçapı ve `LocalStorage` veri şemasını kilitleyen [`DESIGN.md`](./DESIGN.md) dosyası oluşturuldu. |
| **2. Tasarım Dili & Tutarlılık** | [`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill) | Jenerik mor/neon şablonlar yerine sıcak kâğıt + Braun vermilyon + çam yeşili paleti, eşit kenar boşlukları ve sade mikro-etkileşimler uygulandı. |
| **3. Hareketli React Bileşenleri** | [`DavidHDev/react-bits`](https://github.com/DavidHDev/react-bits) | `CountUp` (yumuşak odak/seri sayacı) ve `SpotlightCard` (sakin ışık takipli enstrüman yüzeyi) bileşenleri `prefers-reduced-motion` uyumlu şekilde uyarlandı. |
| **4. İnce Görsel Cila (Polish)** | [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) | *Operate* modu hassasiyetiyle ilk ekran görüntülerinde yakalanan mobil buton satır kırılması, 3 sütunlu mikser başlık taşması ve `1440×900` ekran sığımı düzeltildi. |
| **5. Canlı Tarayıcı QA & Jüri** | [`juliobsz/skills` (`/awwwards`, `/jury`)](https://github.com/juliobsz/skills) | Canlı Vercel URL'si üzerinde `audit.mjs` + `shoot.mjs` + bağımsız kör eleştirmen ile iki turlu denetim yapıldı: `2 FAIL, 16 WARN` → **`0 FAIL, 0 WARN`**, `axe` erişilebilirlik ihlali **`0`**, yavaş mobil LCP `3196 ms` → **`1508 ms`**, ağırlıklı eleştirmen puanı `6.44` → **`7.16`**. |

---

## Veri Modeli (`LocalStorage`)

Veriler tarayıcıda `odak_odasi_v2` anahtarı altında 4 ana bölümde tutulur:
* `settings`: Odak/mola süreleri, günlük hedef dakika, bitiş zili ve `light/dark` tema tercihi
* `tasks` & `activeTaskId`: Görev listesi, etiketler, tahmini/tamamlanan Pomodoro sayıları ve kadrana sabitlenen aktif görev
* `sessions`: Tarih, saat, süre ve görev bazlı tamamlanan odak kayıtları (7 günlük grafik ve CSV kaynağı)
* `ambient`: 3 Web Audio ses kanalının açık/kapalı ve ses düzeyi ayarları

---

## Lisans
MIT
