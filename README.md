# Forza Tiket Film — Mafia Kawe

Web pemesanan tiket film pendek **Mafia Kawe**, tayang di SMK Multicomp pada 15–17 Desember 2026.

## Fitur
- Pilih hari, sesi, paket, dan kursi (termasuk kursi VIP)
- Total harga dihitung otomatis
- Pembayaran lewat QRIS yang tampil langsung di web setelah memesan
- Bukti bayar dikirim ke panitia lewat WhatsApp, lengkap dengan kode pemesanan
- Bukti pemesanan bisa diunduh sebagai PNG atau PDF (berstatus "Menunggu pembayaran")
- Sinkronisasi kursi antar perangkat dengan Firebase (opsional, harus diaktifkan)

## Cara memesan
1. Pilih jadwal, paket, dan kursi.
2. Isi nama, kelas, dan nomor WhatsApp.
3. Tekan tombol pesan. QRIS dan kode pemesanan akan muncul.
4. Bayar lewat QRIS dengan nominal sesuai total (QRIS ini statis, nominal diketik manual).
5. Tekan tombol kirim bukti bayar via WhatsApp, lalu lampirkan screenshot bukti pembayaran di chat tersebut.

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
- Gambar QRIS tertanam di `index.html` (konstanta `QRIS_SRC`). Untuk menggantinya, ganti isi konstanta itu dengan gambar QRIS baru dalam format base64.
- Tiket PNG/PDF hanya bukti pemesanan. Tiket dianggap sah setelah panitia mencocokkan kode pemesanan dengan bukti pembayaran.
- Kursi terkunci sebelum pembayaran dicek. Jika pembeli batal, hapus kursinya di tab **Data** Firebase.
- Kursi yang sudah terjual sebelum Firebase aktif perlu dimasukkan ke `terisi` di `index.html`.
- Cocokkan data kursi dengan bukti pembayaran secara berkala.
