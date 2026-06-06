import {
  CalendarDays,
  ChartNoAxesColumn,
  CircleHelp,
  DoorOpen,
  Eye,
  Images,
  LayoutGrid,
  LayoutTemplate,
  MessageSquareQuote,
  Music4,
  Settings,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { t } from "@/lib/i18n";

export type GuideModule = {
  slug: string;
  label: string;
  icon: LucideIcon;
  content: string;
};

export const GUIDE_MODULES: GuideModule[] = [
  {
    slug: "dashboard",
    label: "Dashboard",
    icon: LayoutGrid,
    content: `# Dashboard

Halaman utama admin yang menampilkan ringkasan aktivitas café.

## Apa yang Ditampilkan

- **Kalender** — Menampilkan event yang akan datang berdasarkan tanggal.
- **Ringkasan** — Jumlah reservasi terbaru dan status-nya.

## Cara Menggunakan

1. Setelah login, Anda otomatis diarahkan ke Dashboard.
2. Klik tanggal di kalender untuk melihat event pada hari tersebut.
3. Gunakan menu navigasi di sidebar untuk berpindah ke modul lain.

## Tips

- Dashboard memberikan gambaran cepat — untuk mengelola data, masuk ke modul masing-masing.`,
  },
  {
    slug: "menu",
    label: "Menu",
    icon: UtensilsCrossed,
    content: `# Menu

Kelola kategori dan item menu yang ditampilkan di halaman publik \`/menu\` dan widget Featured Menu di landing page.

## Fitur

- Buat, edit, dan hapus **kategori** (misal: Hot Coffee, Cold Brew, Snacks)
- Buat, edit, dan hapus **item menu** per kategori
- Upload gambar untuk setiap item
- Atur diskon persen (harga asli dan harga promo ditampilkan otomatis)
- Tandai item sebagai **Best Seller** atau **Promo**
- Toggle ketersediaan item (tersedia / habis)

## Cara Menggunakan

### Menambah Kategori

1. Buka **Admin → Menu**.
2. Klik **Tambah Kategori**.
3. Isi nama kategori dan urutan tampil.
4. Klik **Simpan**.

### Menambah Item Menu

1. Pilih kategori yang diinginkan.
2. Klik **Tambah Item**.
3. Isi nama, deskripsi, harga, dan upload gambar.
4. (Opsional) Isi diskon persen — sistem akan menghitung harga promo otomatis.
5. (Opsional) Centang "Best Seller" atau "Promo".
6. Klik **Simpan**.

### Toggle Ketersediaan

- Klik switch on/off pada item untuk langsung mengubah status ketersediaan.
- Item yang non-aktif tidak tampil di halaman publik.

## Catatan Penting

- Item dengan diskon akan menampilkan harga coret dan harga baru di publik.
- Maksimal 5 item "Best Seller" ditampilkan di widget Featured Menu landing page.
- Menghapus kategori akan menghapus semua item di dalamnya.`,
  },
  {
    slug: "live-music",
    label: "Live Music",
    icon: Music4,
    content: `# Live Music

Kelola jadwal musik live di café. Jadwal ditampilkan di halaman \`/live-music\` dan widget landing page.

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

| Aksi | Fungsi |
|------|--------|
| Cancel | Batalkan jadwal (tidak tampil publik) |
| Finish | Tandai sudah selesai tampil |
| Restore | Kembalikan jadwal yang dibatalkan |

## Catatan Penting

- Hanya jadwal dengan status **Scheduled** yang tampil di publik.
- Widget landing page menampilkan jadwal terdekat berikutnya.`,
  },
  {
    slug: "events",
    label: "Events",
    icon: CalendarDays,
    content: `# Events

Kelola event yang diadakan di café. Event yang dipublikasikan tampil di halaman \`/events\` dan widget landing page.

## Fitur

- Buat event dengan judul, deskripsi, konten rich text, poster, dan galeri gambar
- **Workflow publikasi**: Draft → Published
- Hanya event **Published** yang tampil di publik
- Set tanggal, waktu, dan lokasi
- Tandai event sebagai **Featured**
- Hapus event (satuan atau bulk)

## Cara Menggunakan

### Membuat Event Baru

1. Buka **Admin → Events**.
2. Klik **Buat Event**.
3. Isi informasi event:
   - **Judul** — Nama event
   - **Deskripsi** — Ringkasan singkat
   - **Body** — Konten lengkap (gunakan editor rich text)
   - **Poster** — Upload gambar poster utama
   - **Tanggal & Waktu** — Kapan event berlangsung
   - **Lokasi** — Tempat event
4. Pilih status: **Draft** atau **Published**.
5. Klik **Simpan**.

### Mengelola Status

- **Publish**: Ubah event dari Draft ke Published agar tampil di publik.
- **Unpublish**: Tarik kembali event dari publik tanpa menghapusnya.

## Catatan Penting

- Event **Featured** diprioritaskan di widget landing page.
- Slug URL dibuat otomatis dari judul.`,
  },
  {
    slug: "reservations",
    label: "Reservations",
    icon: ChartNoAxesColumn,
    content: `# Reservations

Kelola permintaan reservasi yang masuk dari pelanggan melalui form publik \`/reservation\`.

## Alur Reservasi

\`\`\`
Pelanggan submit form → Status: NEW
  ↓
Admin menghubungi via WhatsApp → Status: CONTACTED
  ↓
Reservasi dikonfirmasi → Status: CONFIRMED
  ↓
Pelanggan datang → Status: COMPLETED
\`\`\`

Reservasi juga bisa di-**CANCEL** dari status manapun.

## Cara Menggunakan

### Melihat Reservasi

1. Buka **Admin → Reservations**.
2. Daftar reservasi ditampilkan dengan info pelanggan dan status.
3. Gunakan filter untuk melihat berdasarkan status tertentu.

### Memproses Reservasi

1. Klik reservasi untuk lihat detail (nama, HP, tanggal, waktu, jumlah orang, ruangan, catatan).
2. Hubungi pelanggan via WhatsApp.
3. Update status sesuai progress:
   - NEW → CONTACTED → CONFIRMED → COMPLETED
4. (Opsional) Tambahkan catatan admin untuk koordinasi tim.

## Catatan Penting

- Setelah submit form, pelanggan otomatis diarahkan ke WhatsApp.
- Sistem **tidak** mengecek konflik jadwal otomatis — pastikan cek manual.
- Catatan admin hanya terlihat oleh admin.`,
  },
  {
    slug: "rooms",
    label: "Ruangan",
    icon: DoorOpen,
    content: `# Rooms (Ruangan)

Kelola ruangan co-working dan ruang privat yang tersedia untuk booking.

## Fitur

- Buat, edit, dan hapus ruangan
- Upload multiple gambar per ruangan
- Set kapasitas, harga per jam, minimum order
- Konfigurasi jam operasional per hari
- Toggle ketersediaan
- Set mode booking: Shared, Private, atau keduanya

## Cara Menggunakan

### Menambah Ruangan

1. Buka **Admin → Ruangan**.
2. Klik **Tambah Ruangan**.
3. Isi detail:
   - **Nama & Slug** — Nama dan URL identifier
   - **Deskripsi** — Penjelasan ruangan
   - **Kapasitas** — Jumlah orang maksimal
   - **Harga per Jam** — Tarif sewa
   - **Minimum Order** — Minimal belanja
   - **Fasilitas** — WiFi, AC, proyektor, dll
   - **Mode Booking** — Shared dan/atau Private
4. Set **Jam Operasional** per hari.
5. Upload **gambar** ruangan.
6. Klik **Simpan**.

### Toggle Ketersediaan

- Klik switch untuk mengubah status ruangan.
- Ruangan non-aktif tidak muncul di form reservasi dan halaman workspace.

## Catatan Penting

- Ruangan tersedia tampil di \`/work-space\` dan sebagai pilihan di form \`/reservation\`.
- Booking tetap dikonfirmasi manual via WhatsApp.`,
  },
  {
    slug: "gallery",
    label: "Gallery",
    icon: Images,
    content: `# Gallery

Kelola koleksi foto yang ditampilkan di halaman \`/gallery\` dan widget gallery landing page.

## Cara Menggunakan

### Menambah Foto

1. Buka **Admin → Gallery**.
2. Klik **Tambah Item**.
3. Isi judul, kategori (Interior, Food, Events, dll), upload gambar, dan urutan.
4. Klik **Simpan**.

### Toggle Visibilitas

- Klik switch aktif/non-aktif untuk menyembunyikan foto tanpa menghapusnya.

## Catatan Penting

- Maksimal 3 foto ditampilkan di widget Gallery landing page.
- Semua foto aktif ditampilkan di halaman \`/gallery\`.
- Gunakan kategori yang konsisten.`,
  },
  {
    slug: "feedback",
    label: "Feedback",
    icon: MessageSquareQuote,
    content: `# Feedback Pelanggan

Kelola review pelanggan yang tampil di widget Feedback landing page.

## Fitur

- Buat, edit, dan hapus feedback pelanggan
- Isi nama customer, role/konteks, review, highlight, rating, dan foto avatar
- Upload foto customer atau isi URL foto manual
- Toggle feedback aktif/non-aktif
- Tandai feedback sebagai Featured agar diprioritaskan di landing page
- Atur urutan tampil untuk mengontrol susunan marquee

## Cara Menggunakan

### Menambah Feedback

1. Buka **Admin → Feedback**.
2. Klik **Tambah Feedback**.
3. Isi nama customer, role/konteks, review, rating, dan highlight.
4. Upload foto customer atau isi URL foto. Jika kosong, landing page memakai inisial.
5. Atur urutan tampil, status aktif, dan Featured jika perlu.
6. Klik **Simpan**.

### Mengatur Tampilan Landing

- Feedback aktif otomatis masuk ke widget **Feedback Pelanggan** di landing page.
- Feedback Featured tampil lebih dulu.
- Widget menampilkan review dalam dua baris horizontal cyclic dengan rating bintang.

## Catatan Penting

- Gunakan review singkat agar kartu tetap rapi di mobile.
- Rating disimpan 1 sampai 5, tetapi untuk review terbaik disarankan gunakan rating 5.
- Foto avatar sebaiknya rasio kotak dan wajah terlihat jelas.`,
  },
  {
    slug: "faq",
    label: "FAQ",
    icon: CircleHelp,
    content: `# FAQ

Kelola daftar Frequently Asked Questions yang ditampilkan di halaman \`/faq\`.

## Cara Menggunakan

### Menambah FAQ

1. Buka **Admin → FAQ**.
2. Klik **Tambah FAQ**.
3. Isi pertanyaan, jawaban, dan urutan tampil.
4. Klik **Simpan**.

### Toggle Visibilitas

- Klik switch untuk menyembunyikan FAQ tanpa menghapusnya.

## Catatan Penting

- FAQ ditampilkan dalam format accordion di halaman publik.
- Hanya FAQ aktif yang tampil.
- Urutkan dari yang paling sering ditanyakan.`,
  },
  {
    slug: "landing",
    label: "Landing Page",
    icon: LayoutTemplate,
    content: `# Landing Page

Konfigurasi tampilan homepage publik. Landing page menggunakan sistem **widget** — setiap bagian bisa di-enable/disable, diurutkan ulang, dan diberi template visual berbeda.

## Widget & Template

| Widget | Fungsi | Template |
|--------|--------|----------|
| Hero | Banner utama dengan CTA | Classic, Editorial |
| Category Bar | Ikon navigasi cepat | Default, Links |
| Highlights | Kartu keunggulan café | Default, Numbered |
| Featured Menu | Item menu best seller | Default, Spotlight |
| Music & Events | Jadwal musik dan event | Default, Stacked |
| Gallery | Foto ambience | Default, Mosaic |
| Feedback | Review pelanggan dan rating bintang | Cyclic Horizon, Spotlight Wall |
| Reserve CTA | Tombol ajakan reservasi | Default, Split |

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
- Widget otomatis tersembunyi jika panel terkait dimatikan.`,
  },
  {
    slug: "panels",
    label: "Panels",
    icon: Eye,
    content: `# Panels (Navigasi Publik)

Kontrol halaman mana saja yang tampil di navigasi website publik. Panel berfungsi sebagai **feature flag**.

## Panel yang Tersedia

| Panel | Halaman | Efek Tambahan |
|-------|---------|---------------|
| menu | /menu | Widget CategoryBar & FeaturedMenu |
| events | /events | Widget MusicEvents bagian event |
| liveMusic | /live-music | Widget MusicEvents bagian musik |
| gallery | /gallery | Widget Gallery |
| reservation | /reservation | Widget ReserveCTA |
| contact | /contact | Widget ReserveCTA tombol lokasi |
| faq | /faq | — |
| promos | /promos | — |
| workspace | /work-space | — |

## Cara Menggunakan

1. Buka **Admin → Panels**.
2. Untuk setiap panel:
   - **Toggle Enabled** — Tampilkan/sembunyikan dari navbar
   - **Show in Navbar** — Kontrol muncul di header
   - **Nav Group** — Kelompok navigasi
   - **Urutan** — Posisi dalam navigasi
3. Klik **Simpan**.

## Catatan Penting

- Mematikan panel **hanya** menyembunyikan link — halaman tetap bisa diakses via URL.
- Panel mempengaruhi widget landing page.`,
  },
  {
    slug: "rbac",
    label: t("admin.rbac.guide.label"),
    icon: ShieldCheck,
    content: t("admin.rbac.guide.content"),
  },
  {
    slug: "settings",
    label: "Settings",
    icon: Settings,
    content: `# Settings (Pengaturan)

Konfigurasi global website: branding, SEO, kontak, footer, dan embed peta.

## Section

### SEO & Website
- **Nama Site** — Tampil di header dan title browser
- **SEO Title & Description** — Untuk hasil pencarian Google
- **Footer Text** — Teks copyright
- **Default WhatsApp** — Nomor WA untuk redirect reservasi

### Kontak
- **Email, WhatsApp, Alamat** — Info kontak café
- **Jam Buka** — Jam operasional
- **Google Maps URL** — Link tombol "Buka di Maps"

### Peta & Embed
- **Judul & Deskripsi** — Heading section peta
- **Embed URL** — URL iframe dari Google Maps
- **Thumbnail** — Gambar preview peta

## Cara Menggunakan

1. Buka **Admin → Settings**.
2. Edit field pada masing-masing section.
3. Klik **Simpan Pengaturan**.

## Catatan Penting

- Meta title/description penting untuk SEO.
- Nomor WhatsApp digunakan saat submit reservasi — pastikan selalu benar.
- Untuk mengatur navigasi publik, gunakan modul **Panels** (terpisah).`,
  },
];
