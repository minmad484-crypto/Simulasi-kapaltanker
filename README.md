# Simulasi 3D Digital Twin — Sistem Terminal Curah Cair

Aplikasi web interaktif berbasis Three.js untuk memodelkan dan menganalisis sistem bongkar muat kapal tanker, dermaga, stasiun pompa, dan tangki timbun.

## Struktur File
- `index.html` — Halaman utama aplikasi web (wajib berada di root repository)
- `style.css` — Pengaturan tata letak dan tampilan antarmuka
- `scene3d.js` — Engine visualisasi 3D (laut, dermaga, tanker, pipa aliran, tangki timbun)
- `app.js` — Logika simulasi antrian (M/M/1), neraca massa tangki, dan deteksi bottleneck

## Cara Upload ke GitHub Pages
1. Ekstrak seluruh isi file ZIP ini ke satu folder di komputer Anda.
2. Buat repository baru di [GitHub](https://github.com/new) (pilih **Public**).
3. Klik **Add file** > **Upload files**, lalu seret seluruh file (`index.html`, `style.css`, `scene3d.js`, `app.js`, `README.md`) langsung ke halaman upload (jangan masukkan ke dalam subfolder).
4. Klik **Commit changes**.
5. Buka tab **Settings** > **Pages** pada repository tersebut.
6. Pada bagian **Build and deployment**, pilih Source: **Deploy from a branch**, lalu pilih Branch: **`main`** dan folder **`/ (root)`**, kemudian klik **Save**.
7. Tunggu 1–2 menit hingga tautan website aktif muncul di bagian atas halaman Settings > Pages.
