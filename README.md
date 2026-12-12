# Forza Tiket Film — Mafia Kawe

Web pemesanan tiket film pendek **Mafia Kawe**, tayang di SMK Multicomp pada 15–17 Desember 2026.

Isi repo:

| File | Fungsi |
|---|---|
| `index.html` | Web pemesanan untuk pembeli |
| `panitia.html` | Panel panitia (konfirmasi bayar, cek tiket di pintu masuk) |
| `README.md` | Panduan ini |

## Fitur
- Pilih hari, sesi, paket, dan kursi (termasuk kursi VIP lesehan)
- Total harga dihitung otomatis
- Kursi dikunci lewat Firebase Realtime Database sehingga tidak ada pemesanan ganda
- Pembayaran lewat QRIS yang tampil langsung di web setelah memesan
- Bukti bayar dikirim ke panitia lewat WhatsApp, lengkap dengan kode pemesanan
- Bukti pemesanan bisa diunduh sebagai PNG atau PDF (berstatus "Menunggu pembayaran")
- Panel panitia: daftar pesanan, total uang lunas, tombol lunas / sudah masuk / batal, dan tombol WhatsApp ke pembeli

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

## Mengaktifkan Firebase

### 1. Database
1. Buka [Firebase Console](https://console.firebase.google.com), buat proyek, lalu buka **Build → Realtime Database → Create Database**. Pilih lokasi **Singapore (asia-southeast1)** dan mode **locked**.
2. Salin alamat database dari tab **Data** (tanpa garis miring di akhir) ke `firebaseUrl` di `index.html` dan ke `db` di `panitia.html`.

### 2. Login panitia
1. Buka **Authentication → Sign-in method**, aktifkan **Email/Password**.
2. Di tab **Users**, tekan **Add user** untuk tiap panitia, lalu salin **User UID** masing-masing.
3. Di **Realtime Database → Data**, pada akar database, buat node `admin` berisi UID panitia dengan nilai `true` (tipe boolean):

```
admin
  └─ UID_PANITIA: true
```

4. Buka **Project settings → General**, salin **Web API Key**, lalu isi pada `apiKey` di `panitia.html`.

### 3. Rules
Buka tab **Rules**, ganti seluruh isinya dengan aturan berikut, lalu klik **Publish**:

```json
{
  "rules": {
    "kursi": {
      ".read": true,
      ".write": "root.child('admin').child(auth.uid).val() === true",
      "$sesi": {
        "$kursi": {
          ".write": "!data.exists() && newData.exists() && !newData.child('s').exists() && !newData.child('m').exists()"
        }
      }
    },
    "pesanan": {
      ".read": "root.child('admin').child(auth.uid).val() === true",
      ".write": "root.child('admin').child(auth.uid).val() === true",
      "$kode": {
        ".write": "!data.exists() && newData.exists()"
      }
    }
  }
}
```

Artinya:
- Pembeli hanya bisa **membuat** kursi dan pesanan baru, tidak bisa mengubah, menghapus, atau menandai lunas.
- Data `pesanan` (nama, kelas, nomor WA, total) **hanya bisa dibaca panitia**.
- Hanya akun yang UID-nya ada di `admin` yang bisa mengubah status dan menghapus.

## Memasang di GitHub Pages
1. Upload `index.html`, `panitia.html`, dan `README.md` ke repository **Public**. Nama file harus persis seperti itu.
2. Buka **Settings → Pages**.
3. Pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Setiap kali file diganti, tunggu 1–2 menit sampai situs diperbarui.

Alamat setelah aktif:
- Pembeli: `https://NAMA-AKUN.github.io/NAMA-REPO/`
- Panitia: `https://NAMA-AKUN.github.io/NAMA-REPO/panitia.html`

## Memakai panel panitia
Buka `panitia.html`, lalu masuk dengan email dan kata sandi akun panitia dari Firebase Authentication.

| Tombol | Kegunaan |
|---|---|
| **Tandai lunas** | Tekan setelah uang benar-benar masuk di mutasi QRIS |
| **Tandai sudah masuk** | Tekan di pintu masuk agar satu kode tidak dipakai dua kali |
| **Isi nominal** | Muncul jika total pesanan kosong (pesanan lama); isi manual dari bukti bayar |
| **WhatsApp** | Membuka chat ke pembeli dengan pesan penagihan atau konfirmasi |
| **Kembalikan ke menunggu** | Membatalkan status lunas atau masuk |
| **Batalkan pesanan** | Menghapus pesanan dan mengosongkan kursinya (tidak bisa dikembalikan) |

Daftar diperbarui otomatis tiap 8 detik. Pesanan yang belum dibayar lebih dari 15 menit diberi tanda merah, tetapi tidak terhapus otomatis.

## Catatan untuk panitia
- Kursi terkunci sebelum pembayaran dicek. Jika pembeli tidak membayar, batalkan pesanannya lewat panel.
- Kursi yang sudah terjual di luar web bisa dimasukkan ke `terisi` di `index.html`.
- Tiket PNG/PDF hanya bukti pemesanan dan bisa dibagikan ke orang lain. Pengecekan di pintu masuk tetap berdasarkan kode di panel panitia.
- Web tidak bisa mengecek apakah uang benar-benar masuk. Cocokkan nominal bukti bayar dengan total di panel, dan periksa mutasi QRIS. Jangan hanya percaya screenshot.
- Total di panel berasal dari data yang dikirim web pembeli. Cocokkan dengan jumlah kursi dan harga paket sebelum menandai lunas.
- Data kursi di Firebase bisa dibaca publik, tetapi hanya berisi kode pemesanan dan waktu. Nama dan nomor WA tersimpan terpisah dan hanya terbaca panitia.
- Jangan pernah mengunggah kata sandi panitia ke GitHub.
- Sebelum acara, hapus data uji: di tab **Data**, hapus node `kursi` dan `pesanan` (jangan hapus `admin`).
