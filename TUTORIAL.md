# Tutorial revisi: GitHub dan Firebase

Bagian A untuk mengganti file di GitHub saja. Bagian B untuk mengulang Firebase dari awal.

## A. Merevisi file di GitHub

**Cara 1: Unggah ulang (paling aman)**
1. Buka repo Anda di GitHub.
2. Ketuk Add file -> Upload files.
3. Pilih index.html, panitia.html, dan README.md yang baru. Nama harus persis sama, tanpa "(1)" atau spasi.
4. Ketuk Commit changes. File lama otomatis tertimpa.
5. Tunggu 1-2 menit, lalu buka web lewat tab samaran supaya tidak memakai cache lama.

**Cara 2: Edit satu baris**
1. Ketuk file, lalu ikon pensil.
2. Matikan terjemahan Chrome dulu (menu titik tiga -> Terjemahkan -> English), kalau tidak kodenya bisa rusak.
3. Ubah barisnya, lalu Commit changes dua kali.

## B. Mengulang Firebase dari awal

### Opsi 1: Pakai proyek yang sama, hanya kosongkan data
1. Buka Realtime Database -> Data.
2. Hapus node `kursi` dan `pesanan` (ketuk node-nya, lalu ikon tempat sampah).
3. JANGAN hapus `admin`.

Alamat database dan API Key tidak berubah, jadi file di GitHub tidak perlu diganti.

### Opsi 2: Buat proyek baru
Alamat database dan API Key berubah, jadi kedua file harus diperbarui juga.

**1. Buat proyek dan database**
1. Buka console.firebase.google.com, lalu Add project.
2. Buka Build -> Realtime Database -> Create Database.
3. Pilih lokasi Singapore (asia-southeast1) dan mode Locked.
4. Salin alamat database di tab Data, tanpa garis miring di ujung.

**2. Aktifkan login**
1. Buka Authentication -> Get started -> Sign-in method -> Email/Password -> Enable.
2. Di tab Users, ketuk Add user, isi email dan kata sandi panitia.
3. Salin User UID pengguna itu.

**3. Daftarkan panitia**
1. Buat file admin.json di editor teks HP:

```json
{
  "admin": {
    "TEMPEL_UID_DI_SINI": true
  }
}
```

2. Di Realtime Database -> Data, pastikan Anda di akar database (alamat paling atas, bukan `kursi`).
3. Ketuk menu titik tiga -> Import JSON, pilih admin.json, lalu Import.
4. Impor ini menimpa semua data di posisi itu, jadi lakukan SEBELUM ada pesanan.

**4. Pasang Rules**
Buka tab Rules, hapus isinya, tempel ini, lalu Publish:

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

**5. Ambil Web API Key**
1. Buka ikon roda gigi -> Project settings -> General.
2. Di Your apps, ketuk Add app -> Web, beri nama bebas, lalu Register app.
3. Dari kode yang muncul, catat `apiKey` dan `databaseURL`. Setelah itu ketuk Lanjutkan ke konsol.

**6. Perbarui file**
- Di index.html, ganti `firebaseUrl` dengan alamat database baru.
- Di panitia.html, ganti `db` dengan alamat database baru dan `apiKey` dengan kunci baru.
- Ganti hanya teks di dalam tanda kutip. Jangan hapus tanda kutip dan komanya.
- Unggah keduanya ke GitHub seperti di Bagian A.

## C. Tes setelah selesai
1. Buka web pembeli, pesan satu kursi.
2. Buka panitia.html, lalu masuk. Pesanan baru harus muncul lengkap dengan nama, kelas, dan total.
3. Tekan Tandai lunas. "Uang lunas" harus bertambah.
4. Tekan Batalkan pesanan untuk menghapus data percobaan.

## D. Kalau ada masalah

| Gejala | Penyebab dan solusi |
|---|---|
| "Web API Key belum diisi" | apiKey di panitia.html masih ISI_... Isi dan unggah ulang. |
| "Web API Key belum benar" | Ada huruf yang salah salin. Salin ulang dari Firebase. |
| "Email atau kata sandi salah" | Reset atau buat ulang pengguna di Authentication. |
| "Akun belum terdaftar sebagai panitia" | UID di admin berbeda dengan UID pengguna, atau nilainya bukan boolean true. |
| Nama dan total "-" | Pesanan lama, atau index.html lama masih tampil. Buka lewat tab samaran. |
| Kursi tidak bisa dipesan | Cek Rules sudah Published dan firebaseUrl benar. |
| 404 di GitHub | Nama file salah atau Pages belum aktif. Cek Settings -> Pages. |
| Kode di GitHub tampak aneh | Terjemahan Chrome aktif. Matikan sebelum mengedit. |

Sebelum acara: hapus data percobaan (`kursi` dan `pesanan`), tetapi jangan hapus `admin`.
