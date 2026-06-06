# Live Music

Kelola jadwal musik live di café. Jadwal ditampilkan di halaman `/live-music` dan widget landing page.

## Fitur

- Dua tipe jadwal:
  - **Routine** — Berulang setiap minggu di hari tertentu (misal: Jazz Night setiap Jumat)
  - **Special** — Satu kali pada tanggal spesifik
- Upload poster performer
- Kelola status: Scheduled → Cancelled / Finished
- Tandai sebagai Featured

## Cara Menggunakan

### Menambah Jadwal

1. Buka **Admin → Live Music**.
2. Klik **Tambah Jadwal**.
3. Isi informasi:
   - **Nama Performer** — Siapa yang tampil
   - **Genre** — Jenis musik
   - **Poster** — Upload gambar (opsional)
   - **Tipe Jadwal**: Routine → Pilih hari, Special → Pilih tanggal
   - **Jam Mulai & Selesai**
4. Klik **Simpan**.

### Mengelola Status

| Aksi    | Fungsi                                |
| ------- | ------------------------------------- |
| Cancel  | Batalkan jadwal (tidak tampil publik) |
| Finish  | Tandai sudah selesai tampil           |
| Restore | Kembalikan jadwal yang dibatalkan     |

## Catatan Penting

- Hanya jadwal dengan status **Scheduled** yang tampil di publik.
- Widget landing page menampilkan jadwal terdekat berikutnya.
