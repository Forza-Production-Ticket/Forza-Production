# Forza Tiket Film — Paket Deploy

Web pemesanan tiket film **Mafia Kawe** (SMK Multicomp). Kursi yang sudah dipesan
tersimpan di **Firebase Realtime Database**, jadi semua pengunjung melihat kursi
yang sama dan tidak bisa terjadi pemesanan ganda.

Satu paket ini bisa dipasang di tiga tempat: **Firebase Hosting**, **GitHub Pages**,
atau **InfinityFree**. Semuanya memakai database Firebase yang sama.

## Isi paket

```
forza-tiket-deploy/
├── public/
│   ├── index.html            ← seluruh website (satu file)
│   └── .nojekyll
├── database.rules.json       ← aturan keamanan database (anti pesan ganda)
├── firebase.json             ← konfigurasi Firebase Hosting + rules
├── .firebaserc               ← isi project ID Firebase kamu
├── .github/workflows/
│   └── deploy-pages.yml      ← otomatis deploy ke GitHub Pages
├── .gitignore
└── README.md
```

---

## Langkah 0 — Siapkan Firebase (wajib, cukup sekali)

Langkah ini dibutuhkan untuk **ketiga** pilihan di bawah.

1. Buka <https://console.firebase.google.com> → **Add project** → beri nama
   (contoh: `forza-tiket-mafiakawe`). Google Analytics boleh dimatikan.
2. Menu kiri **Build → Realtime Database → Create Database**.
   - Lokasi: **Singapore (asia-southeast1)** (terdekat dengan Indonesia).
   - Mode: **Locked mode** (aturan sebenarnya dipasang di langkah 4).
3. Di tab **Data** salin alamat database yang tampil di bagian atas, bentuknya:
   `https://NAMA-PROYEK-default-rtdb.asia-southeast1.firebasedatabase.app`
4. Buka tab **Rules**, hapus isinya, tempel seluruh isi file
   `database.rules.json`, lalu klik **Publish**.
   (Kalau nanti kamu memakai `firebase deploy`, rules ini ikut terpasang otomatis.)
5. Buka `public/index.html`, cari baris ±475:

   ```js
   firebaseUrl: ""
   ```

   isi dengan alamat dari langkah 3, **tanpa** garis miring di akhir dan **tanpa** `/kursi`:

   ```js
   firebaseUrl: "https://NAMA-PROYEK-default-rtdb.asia-southeast1.firebasedatabase.app"
   ```

   Alamat ini memang publik; yang menjaga keamanan adalah `database.rules.json`, bukan kerahasiaan alamatnya.

Paket gratis Firebase (Spark) cukup untuk acara sekolah dan tidak memerlukan kartu kredit.

---

## Opsi A — Firebase Hosting

Hasil: `https://PROJECT-ID.web.app`

1. Pasang Node.js (<https://nodejs.org>, versi LTS), lalu di terminal:

   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. Buka `.firebaserc`, ganti `GANTI-DENGAN-PROJECT-ID` dengan **Project ID** kamu
   (Firebase Console → ikon roda gigi → Project settings → Project ID).
3. Di folder paket ini jalankan:

   ```bash
   firebase deploy
   ```

   Perintah ini memasang website **dan** rules database sekaligus.
4. Setiap kali `index.html` diubah, jalankan `firebase deploy` lagi.

Hanya website saja: `firebase deploy --only hosting`.
Hanya rules: `firebase deploy --only database`.

---

## Opsi B — GitHub Pages

Hasil: `https://USERNAME.github.io/NAMA-REPO/`

1. Buat repository baru di GitHub (untuk akun gratis, repo harus **Public**).
2. Dari folder paket ini, di terminal:

   ```bash
   git init
   git add .
   git commit -m "deploy pertama"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```

   Disarankan lewat `git` karena folder `.github` bersifat tersembunyi dan sering
   tidak ikut terunggah kalau memakai drag-and-drop di web GitHub.
3. Di GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Buka tab **Actions**. Workflow *Deploy ke GitHub Pages* akan berjalan sendiri
   setiap kali kamu push ke `main`. Kalau run pertama gagal karena Pages belum aktif,
   atur Source di langkah 3 lalu klik **Re-run all jobs**.
5. Alamat situs muncul di ringkasan workflow dan di **Settings → Pages**.

Alternatif tanpa Actions: salin `public/index.html` ke folder `docs/`, lalu di
**Settings → Pages** pilih *Deploy from a branch* → `main` → `/docs`.

---

## Opsi C — InfinityFree

Hasil: subdomain gratis, mis. `forza-tiket.rf.gd`, atau domain milikmu sendiri.

1. Daftar di <https://www.infinityfree.com> → **Create Account** → pilih subdomain gratis
   atau domain sendiri. Tunggu akun aktif (beberapa menit).
2. Dari Client Area buka **Control Panel** → **Online File Manager**
   (atau pakai FTP/FileZilla; datanya ada di *FTP Details*).
3. Masuk ke folder **`htdocs`**, hapus file bawaan (mis. `index2.html`), lalu unggah
   **hanya** `public/index.html`. File lain di paket ini tidak diperlukan di InfinityFree.
4. Buka alamat situsmu. Jika tersedia, aktifkan SSL gratis dari Client Area
   (bagian *SSL Certificates*).
5. Untuk mengubah isi situs: unggah ulang `index.html` dan timpa file lama.

Pastikan `firebaseUrl` sudah terisi (Langkah 0, butir 5) **sebelum** mengunggah.

---

## Cara menguji

1. Buka situs di dua perangkat/browser berbeda.
2. Pesan kursi (mis. A1) di perangkat pertama, selesaikan sampai tiket tampil.
3. Di perangkat kedua, kursi A1 harus terkunci dalam ±5 detik (situs menyinkronkan
   setiap 5 detik). Kalau A1 sedang dipilih di perangkat kedua, muncul pesan
   bahwa kursi baru saja dipesan orang lain.
4. Di Firebase Console → Realtime Database → Data akan ada `kursi → sel-1 → A1`
   berisi `o` (kode pesanan `FZT-XXXXX`) dan `t` (waktu pesan).

Catatan: paket ini disusun tanpa akses internet sehingga belum diuji langsung ke
database Firebase milikmu. Lakukan pengujian di atas sebelum acara dibuka.

---

## Mengelola pesanan (panitia)

Semua dilakukan lewat Firebase Console → Realtime Database → Data.
Console tidak terikat rules, jadi panitia selalu bisa mengubah data.

| Kebutuhan | Cara |
|---|---|
| Lihat kursi terisi | Buka `kursi → kode-hari-sesi` (mis. `sel-1` = Selasa sesi 1; `rab`, `kam` untuk Rabu, Kamis) |
| Cocokkan dengan WhatsApp | Nilai `o` sama dengan kode `FZT-XXXXX` di pesan WA pemesan |
| Lepas kursi (bayar tidak masuk / batal) | Arahkan kursor ke node kursi → ikon hapus (×) → konfirmasi |
| Kosongkan semua sebelum acara | Hapus node `kursi` |
| Cadangkan data | Menu ⋮ di atas panel Data → **Export JSON** |

---

## Soal keamanan (apa adanya)

Yang dijamin `database.rules.json`:

- Kursi hanya bisa dipesan bila **masih kosong** (pesanan ganda ditolak oleh server).
- Hanya nama sesi `sel/rab/kam-1…5` dan kursi `A1…D4` yang diterima; data lain ditolak.
- Kursi hanya bisa dihapus **dalam 60 detik** setelah dipesan. Ini dipakai situs untuk
  membatalkan sebagian kursi bila pesanan multi-kursi gagal di tengah jalan.

Yang **tidak** dijamin: tidak ada login pengunjung, jadi orang iseng yang tahu alamat
database bisa mengisi kursi kosong tanpa membayar. Karena itu anggap kursi sah
hanya setelah bukti pembayaran diterima lewat WhatsApp, dan hapus kursi yang tidak
dibayar lewat console. Kalau perlu pengamanan lebih ketat, aktifkan Firebase App Check
atau Anonymous Authentication.

---

## Pemecahan masalah

| Gejala | Penyebab / solusi |
|---|---|
| Kursi tidak sinkron antar perangkat | `firebaseUrl` masih kosong atau salah ketik. Buka Console browser (F12) dan lihat error. |
| Muncul "Koneksi bermasalah, kursi belum terkunci" | Rules belum di-Publish, alamat database salah, atau jam HP selisih lebih dari 15 menit dari waktu asli. |
| `firebase deploy` error *database not found* | Realtime Database belum dibuat (Langkah 0, butir 2). |
| `firebase deploy` error *project not found* | Project ID di `.firebaserc` belum diganti. |
| GitHub Pages 404 | Source belum diset ke **GitHub Actions**, atau workflow belum selesai. Cek tab Actions. |
| Workflow GitHub meminta versi action baru | Naikkan nomor versi di `.github/workflows/deploy-pages.yml`. |
| InfinityFree menampilkan halaman bawaan | File `index.html` belum di dalam folder `htdocs`, atau `index2.html` bawaan belum dihapus. |
| Kursi tersangkut padahal tidak ada yang bayar | Hapus node kursi itu di Console. |
