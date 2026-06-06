# Manajemen Pengguna (Role & Hak Akses)

Akses admin digunakan untuk mengatur siapa boleh membuka halaman admin dan menjalankan aksi tertentu. Sistem ini memakai **role**, **hak akses**, dan **modul**.

## Konsep Utama

| Istilah               | Fungsi                                                                             |
| --------------------- | ---------------------------------------------------------------------------------- |
| Super Admin           | Akun tertinggi. Tidak dibuat dari UI dan otomatis melewati semua pengecekan akses. |
| Role                  | Kelompok akses untuk akun admin, misalnya Event Admin atau Customer Support.       |
| Hak Akses             | Access key spesifik seperti `admin.event.edit` atau `admin.reservation.delete`.    |
| Modul                 | Bundle hak akses yang bisa dipasang ke role.                                       |
| Penyesuaian Hak Akses | Perubahan akses di level role setelah role mendapat modul.                         |
| Akses Efektif         | Hak akses final yang benar-benar dimiliki role atau user.                          |

## Alur Role, Modul, dan Hak Akses

```mermaid
flowchart TD
  USER[Akun Admin]
  ROLE[Role]
  MODULE[Modul]
  MODULE_PERMISSION[Hak Akses Modul]
  ADDED[Hak Akses Tambahan]
  REMOVED[Hak Akses yang Dihapus]
  EFFECTIVE[Hak Akses Efektif]
  CHECK[Middleware Cek Access Key]
  ALLOW[Request Diizinkan]
  DENY[403 Forbidden]

  USER --> ROLE
  ROLE --> MODULE
  MODULE --> MODULE_PERMISSION
  ROLE --> ADDED
  ROLE --> REMOVED
  MODULE_PERMISSION --> EFFECTIVE
  ADDED --> EFFECTIVE
  REMOVED -. mengurangi .-> EFFECTIVE
  EFFECTIVE --> CHECK
  CHECK --> ALLOW
  CHECK --> DENY
```

## Definisi Hak Akses di Detail Role

Di detail role ada empat kelompok hak akses. Ini penting karena role bisa mendapat akses dari modul, lalu tetap bisa disesuaikan.

| Kelompok               | Sumber                       | Fungsi                                                                     | Contoh                                                                                                                                                                      |
| ---------------------- | ---------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hak Akses Bawaan       | Modul yang dipasang ke role  | Akses otomatis dari semua modul role                                       | Role Event Admin dipasang ke modul Manajemen Event, maka mendapat `admin.event.list`, `admin.event.detail`, `admin.event.create`, `admin.event.edit`, `admin.event.delete`. |
| Hak Akses Tambahan     | Penyesuaian langsung di role | Menambah akses spesifik di luar modul role                                 | Event Admin juga perlu melihat reservasi, maka tambahkan `admin.reservation.list`.                                                                                          |
| Hak Akses yang Dihapus | Penyesuaian langsung di role | Menghapus akses tertentu yang diwarisi dari modul                          | Event Admin tidak boleh hapus event, maka hapus `admin.event.delete`.                                                                                                       |
| Hak Akses Efektif      | Hasil akhir sistem           | Akses final yang dipakai middleware untuk mengizinkan atau menolak request | Semua akses bawaan + tambahan - yang dihapus.                                                                                                                               |

Rumusnya:

```
Hak Akses Efektif = Hak Akses Bawaan + Hak Akses Tambahan - Hak Akses yang Dihapus
```

Untuk user yang punya lebih dari satu role:

```
Hak Akses Efektif User = gabungan Hak Akses Efektif dari semua role user
```

Super Admin tidak mengikuti rumus di atas karena Super Admin melewati semua pengecekan akses.

## Kapan Pakai Modul, Tambahan, dan Dihapus

Gunakan aturan ini supaya konfigurasi tetap rapi ketika jumlah modul dan hak akses makin banyak.

| Kebutuhan                                                                | Pakai Apa                        | Alasan                                                                                             |
| ------------------------------------------------------------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------- |
| Role butuh seluruh akses untuk satu area kerja                           | Pasang **Modul**                 | Modul adalah bundle reusable, jadi lebih mudah dikelola daripada memilih permission satu per satu. |
| Role hanya butuh satu atau dua akses lintas modul                        | Pakai **Hak Akses Tambahan**     | Tidak perlu memasang modul besar kalau hanya butuh akses kecil.                                    |
| Role butuh hampir semua akses dari modul, kecuali beberapa aksi sensitif | Pakai **Hak Akses yang Dihapus** | Tetap bisa memakai bundle modul, tapi aksi seperti delete atau publish bisa dicabut.               |
| Ingin tahu akses final role sebelum diberikan ke user                    | Baca **Hak Akses Efektif**       | Ini hasil akhir yang dipakai sistem untuk authorize request.                                       |

Contoh keputusan:

- **Event Admin**: pasang modul Manajemen Event, lalu hapus `admin.event.delete` kalau tidak boleh menghapus event.
- **Customer Support**: pasang modul Reservasi, lalu tambahkan `admin.event.list` kalau perlu melihat daftar event untuk menjawab customer.
- **Finance Admin**: pasang modul Finance, lalu jangan pasang modul Event kalau tidak ada kebutuhan operasional event.

## Urutan Konfigurasi yang Disarankan

1. Buat **Hak Akses** terlebih dahulu untuk setiap action yang perlu dikontrol.
2. Kelompokkan hak akses ke dalam **Modul** sesuai area fitur.
3. Buat **Role** berdasarkan tanggung jawab kerja.
4. Pasang **Modul** ke role.
5. Cek **Hak Akses Bawaan** untuk memastikan warisan dari modul sudah benar.
6. Tambahkan akses kecil lewat **Hak Akses Tambahan** jika role perlu akses lintas modul.
7. Cabut akses sensitif lewat **Hak Akses yang Dihapus** jika role tidak boleh menjalankan action tertentu.
8. Validasi final di **Hak Akses Efektif**.
9. Assign role ke user.

## Struktur Access Key

Gunakan key yang jelas dan berbasis aksi.

Contoh yang benar:

```
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
admin.event.delete
```

Hindari key umum:

```
admin.event.crud
admin.event.manage
```

## Cara Membuat Role

1. Buka **Admin → Manajemen Pengguna → Role**.
2. Isi **Nama role** dan **Deskripsi**.
3. Klik **Buat role**.
4. Masuk ke detail role.
5. Pilih modul yang ingin dipasang.
6. Simpan modul.

## Cara Mengatur Modul

1. Buka **Admin → Manajemen Pengguna → Modul**.
2. Buat modul baru atau buka detail modul yang sudah ada.
3. Pilih hak akses yang termasuk ke dalam modul tersebut.
4. Klik **Simpan hak akses**.

Contoh:

| Modul               | Hak Akses                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| Manajemen Event     | admin.event.list, admin.event.detail, admin.event.create, admin.event.edit, admin.event.delete     |
| Manajemen Reservasi | admin.reservation.list, admin.reservation.detail, admin.reservation.edit, admin.reservation.delete |

## Cara Mengatur Hak Akses

1. Buka **Admin → Manajemen Pengguna → Hak Akses**.
2. Isi nama, access key, dan deskripsi.
3. Pilih modul terkait jika hak akses ini masuk ke bundle tertentu.
4. Klik **Buat hak akses** atau **Simpan** pada data yang diedit.

## Penyesuaian Hak Akses

Penyesuaian dipakai ketika role mewarisi akses dari modul, tetapi butuh pengecualian.

Contoh:

Role **Event Admin** memakai modul **Manajemen Event**, sehingga otomatis mendapat:

```
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
admin.event.delete
```

Jika Event Admin tidak boleh menghapus event:

1. Buka detail role **Event Admin**.
2. Lihat bagian **Hak Akses Bawaan** untuk memastikan `admin.event.delete` memang datang dari modul.
3. Pada bagian **Hak Akses yang Dihapus**, pilih `admin.event.delete`.
4. Klik **Simpan penyesuaian hak akses**.

Hasil akhirnya:

```
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
```

Contoh lain, Event Admin perlu melihat daftar reservasi tetapi tidak perlu seluruh modul reservasi:

1. Buka detail role **Event Admin**.
2. Pada bagian **Hak Akses Tambahan**, pilih `admin.reservation.list`.
3. Klik **Simpan penyesuaian hak akses**.

Hasil akhirnya:

```
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
admin.reservation.list
```

## Cara Membaca Akses Efektif

Gunakan bagian **Hak Akses Efektif** di detail role sebagai sumber kebenaran sebelum memberikan role ke user.

Checklist:

- Kalau akses muncul di **Hak Akses Bawaan**, akses itu berasal dari modul.
- Kalau akses muncul di **Hak Akses Tambahan**, akses itu ditambahkan manual ke role.
- Kalau akses muncul di **Hak Akses yang Dihapus**, akses itu tidak akan masuk ke final walaupun diwarisi dari modul.
- Kalau akses tidak muncul di **Hak Akses Efektif**, user dengan role tersebut tidak bisa menjalankan action terkait.

Contoh mapping middleware:

| Request Admin         | Access Key yang Dicek    | Harus Ada di Hak Akses Efektif |
| --------------------- | ------------------------ | ------------------------------ |
| Buka daftar event     | `admin.event.list`       | Ya                             |
| Edit event            | `admin.event.edit`       | Ya                             |
| Hapus event           | `admin.event.delete`     | Ya                             |
| Buka daftar reservasi | `admin.reservation.list` | Ya                             |

## Cara Assign Role ke User

1. Buka **Admin → Manajemen Pengguna → Akun Admin**.
2. Cari akun admin.
3. Pilih satu atau beberapa role.
4. Klik **Simpan role**.

## Cara Membuat Akun Admin

Fitur ini hanya tersedia untuk Super Admin.

1. Buka **Admin → Manajemen Pengguna → Akun Admin**.
2. Klik **Buat akun admin**.
3. Isi nama, email, password, dan konfirmasi password.
4. Pilih role awal jika user langsung perlu akses tertentu.
5. Pastikan status **Akun aktif** sesuai kebutuhan.
6. Klik **Simpan akun admin**.

Akun yang dibuat dari UI selalu bertipe **ADMIN**. Akun **Super Admin** tetap hanya dibuat langsung dari database atau seed.

Catatan:

- Satu user bisa punya beberapa role.
- Hak akses efektif user adalah gabungan dari semua role yang dipasang.
- Super Admin tetap bisa mengakses semuanya walaupun tidak punya role.

## Log Audit

Setiap perubahan akses admin dicatat di **Admin → Manajemen Pengguna → Log Audit**.

Yang dicatat:

- Role dibuat, diubah, atau dihapus.
- Hak akses dibuat, diubah, atau dihapus.
- Modul dibuat, diubah, atau dihapus.
- Modul dipasang ke role.
- Penyesuaian hak akses role diubah.
- Akun admin dibuat oleh Super Admin.
- Role user diubah.

## Catatan Penting

- Super Admin tidak boleh dibuat dari UI. Akun ini hanya dibuat langsung dari database atau seed.
- Super Admin boleh membuat akun admin biasa dari UI.
- Jangan pakai access key generik seperti `crud` atau `manage`.
- Untuk fitur baru, buat access key terlebih dahulu, masukkan ke modul, lalu assign modul ke role.
- Setelah assign modul ke role, tetap cek **Hak Akses Efektif** di detail role untuk memastikan hasil akhirnya benar.
