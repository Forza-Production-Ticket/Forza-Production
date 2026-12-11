# Forza Tiket Film — Mafia Kawe

Web pemesanan tiket film pendek **Mafia Kawe**, tayang di SMK Multicomp pada 15–17 Desember 2026.

## Fitur
- Pilih hari, sesi, paket, dan kursi (termasuk kursi VIP lesehan)
- Total harga dihitung otomatis
- Kursi dikunci lewat Firebase Realtime Database sehingga tidak ada pemesanan ganda
- Pembayaran lewat QRIS yang tampil langsung di web setelah memesan
- Bukti bayar dikirim ke panitia lewat WhatsApp, lengkap dengan kode pemesanan
- Bukti pemesanan bisa diunduh sebagai PNG atau PDF (berstatus "Menunggu pembayaran")

## Cara memesan
1. Pilih jadwal, paket, dan kursi.
2. Isi nama, kelas, dan nomor WhatsApp.
3. Tekan **Pesan dan bayar lewat QRIS**. QRIS dan kode pemesanan akan muncul.
4. Bayar lewat QRIS sesuai total. QRIS ini statis, jadi nominal diketik manual.
5. Tekan **Kirim bukti bayar via WhatsApp**, lalu lampirkan screenshot bukti pembayaran di chat tersebut.
6. Kirim bukti maksimal 15 menit setelah memesan agar kursi tidak dibatalkan.

## Pengaturan di `index.html`
Semua pengaturan ada di blok `CONFIG` di bagian atas script:

| Pengaturan | Fungsi |
|---|---|
| `wa` | Nomor WhatsApp panitia (format 62..., tanpa 0 di depan) |
| `kapasitas` | Jumlah slot tiket per sesi |
| `maxKursi` | Maksimal kursi per pesanan |
| `tambahanVip` | Tambahan harga per kursi VIP (D1–D4) |
| `paket` | Daftar paket dan harga |
| `hari` | Hari, tanggal, dan jam sesi |
| `terisi` | Kursi yang sudah terjual di luar web |
| `firebaseUrl` | Alamat Firebase Realtime Database |
| `qrisNama` | Nama merchant QRIS (muncul di pesan WhatsApp) |

Gambar QRIS tertanam di file, pada konstanta `QRIS_SRC`. Untuk menggantinya, ganti isi konstanta itu dengan gambar QRIS baru dalam format base64.

## Mengaktifkan sinkronisasi kursi (Firebase)
Selama `firebaseUrl` kosong, kursi terpesan hanya tersimpan di perangkat pemesan, sehingga pesanan ganda bisa terjadi.

1. Buka [Firebase Console](https://console.firebase.google.com), buat proyek, lalu buka **Build → Realtime Database → Create Database**. Pilih lokasi **Singapore (asia-southeast1)** dan mode **locked**.
2. Buka tab **Rules**, ganti seluruh isinya dengan aturan berikut, lalu klik **Publish**:

```json
{
  "rules": {
    "kursi": {
      ".read": true,
      "$sesi": {
        ".validate": "$sesi.matches(/^(sel|rab|kam)-[1-5]$/)",
        "$kursi": {
          ".validate": "$kursi.matches(/^[A-D][1-4]$/) && newData.hasChildren(['o','t'])",
          ".write": "!data.exists() || (!newData.exists() && now - data.child('t').val() < 120000)"
        }
      }
    }
  }
}
```

   Aturan ini mengizinkan menulis hanya ke kursi yang masih kosong, dan menghapus hanya dalam 2 menit pertama (untuk membatalkan kursi yang sempat terkunci saat pesanan gagal). Hanya nama sesi dan kursi yang valid yang bisa tersimpan.

3. Salin alamat database dari tab **Data** (tanpa garis miring di akhir) ke `firebaseUrl` di `index.html`:

```js
firebaseUrl: "https://NAMA-PROYEK-default-rtdb.asia-southeast1.firebasedatabase.app",
```

4. Upload ulang `index.html`.
5. Tes dengan dua perangkat: pesan kursi yang sama secara bersamaan. Hanya satu yang boleh berhasil.
6. Hapus data uji sebelum acara: di tab **Data**, hapus node `kursi`.

## Memasang di GitHub Pages
1. Upload `index.html` dan `README.md` ke repository **Public**.
2. Buka **Settings → Pages**.
3. Pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Setiap kali `index.html` diganti, tunggu 1–2 menit sampai situs diperbarui.

## Catatan untuk panitia
- Kursi terkunci sebelum pembayaran dicek. Jika pembeli batal atau tidak membayar, hapus kursinya di tab **Data** Firebase (cari berdasarkan kode pemesanan, contoh `FZT-AB12C`).
- Kursi yang sudah terjual sebelum Firebase aktif atau dijual langsung di tempat bisa ditambahkan di tab **Data**, atau dimasukkan ke `terisi` di `index.html`.
- Tiket PNG/PDF hanya bukti pemesanan. Tiket dianggap sah setelah panitia mencocokkan kode pemesanan dengan bukti pembayaran.
- Web tidak bisa mengecek apakah uang benar-benar masuk. Cocokkan nominal pada bukti bayar dengan total di pesan WhatsApp, dan periksa data kursi secara berkala.
- Data kursi di Firebase bisa dibaca publik, tetapi hanya berisi kode pemesanan dan waktu, tanpa nama atau nomor WA pembeli.
