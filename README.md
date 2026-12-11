# Forza Tiket Film — Mafia Kawe

Web pemesanan tiket film pendek **Mafia Kawe**, tayang di SMK Multicomp pada 15–17 Desember 2026.

## Fitur
- Pilih hari, sesi, paket, dan kursi (termasuk kursi VIP)
- Total harga dihitung otomatis
- Pesanan dikirim ke panitia lewat WhatsApp, lengkap dengan kode pemesanan
- Sinkronisasi kursi antar perangkat dengan Firebase (opsional, harus diaktifkan)

## Cara memesan
1. Pilih jadwal, paket, dan kursi.
2. Isi nama, kelas, dan nomor WhatsApp.
3. Tekan tombol pesan, lalu kirim pesan yang muncul di WhatsApp.
4. Lampirkan bukti pembayaran di chat tersebut.

## Mengaktifkan sinkronisasi kursi
Selama `firebaseUrl` di `index.html` kosong, kursi terpesan hanya tersimpan di perangkat pemesan, sehingga pesanan ganda bisa terjadi.

1. Buat proyek di [Firebase Console](https://console.firebase.google.com), lalu buat **Realtime Database**.
2. Pada tab **Rules**, tempel aturan berikut lalu **Publish**:

```json
{
  "rules": {
    "kursi": {
      ".read": true,
      "$sesi": {
        "$kursi": {
          ".write": "!data.exists()",
          ".validate": "newData.hasChildren(['o','t'])"
        }
      }
    }
  }
}
```

3. Salin alamat database ke `firebaseUrl` di `index.html`, lalu upload ulang.
4. Tes dengan dua perangkat.

## Memasang di GitHub Pages
1. Upload `index.html` dan `README.md` ke repository **Public**.
2. Buka **Settings → Pages**.
3. Pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.

## Catatan untuk panitia
- Kursi terkunci sebelum pembayaran dicek. Jika pembeli batal, hapus kursinya di tab **Data** Firebase.
- Kursi yang sudah terjual sebelum Firebase aktif perlu dimasukkan ke `terisi` di `index.html`.
- Cocokkan data kursi dengan bukti pembayaran secara berkala.
