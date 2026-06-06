# Landing Page

Konfigurasi tampilan homepage publik. Landing page menggunakan sistem **widget** — setiap bagian bisa di-enable/disable, diurutkan ulang, dan diberi template visual berbeda.

## Widget & Template

| Widget         | Fungsi                              | Template                       |
| -------------- | ----------------------------------- | ------------------------------ |
| Hero           | Banner utama dengan CTA             | Classic, Editorial             |
| Category Bar   | Ikon navigasi cepat                 | Default, Links                 |
| Highlights     | Kartu keunggulan café               | Default, Numbered              |
| Featured Menu  | Item menu best seller               | Default, Spotlight             |
| Music & Events | Jadwal musik dan event              | Default, Stacked               |
| Gallery        | Foto ambience                       | Default, Mosaic                |
| Feedback       | Review pelanggan dan rating bintang | Cyclic Horizon, Spotlight Wall |
| Reserve CTA    | Tombol ajakan reservasi             | Default, Split                 |

## Cara Menggunakan

1. Buka **Admin → Landing**.
2. Untuk setiap widget:
   - **Toggle On/Off** — Tampilkan atau sembunyikan
   - **Pilih Template** — Ganti tampilan visual
   - **Ubah Urutan** — Geser posisi widget
3. Klik **Simpan**.

## Detail Template

### Hero

- **Classic** — Banner penuh dengan teks tengah dan tombol CTA
- **Editorial** — Layout samping dengan teks di kiri, gambar di kanan

### Category Bar

- **Default** — Ikon besar dengan label
- **Links** — Pill kecil dalam satu baris

### Highlights

- **Default** — Kartu dengan ikon dan deskripsi
- **Numbered** — Grid bernomor (01, 02, 03)

### Featured Menu

- **Default** — Grid kartu menu
- **Spotlight** — Satu item besar + sidebar item kecil

### Music & Events

- **Default** — Dua kartu terpisah
- **Stacked** — Satu kartu bertumpuk

### Gallery

- **Default** — Grid tiga kolom
- **Mosaic** — Satu besar + dua kecil

### Feedback

- **Cyclic Horizon** — Dua baris review berjalan horizontal, baris kedua dibuat offset agar lebih dinamis
- **Spotlight Wall** — Satu review utama tampil besar, review lain menjadi kartu compact bertingkat

### Reserve CTA

- **Default** — Banner penuh dengan tombol tengah
- **Split** — Dua kolom (info + tombol)

## Catatan Penting

- Konten diambil otomatis dari modul terkait (Menu, Events, dll).
- Widget otomatis tersembunyi jika panel terkait dimatikan.
