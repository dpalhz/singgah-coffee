# Pengeluaran

Modul Pengeluaran digunakan untuk mencatat dan memantau biaya operasional café, seperti pembelian bahan baku, kemasan, utilitas, sewa, perawatan, pemasaran, dan kebutuhan operasional lainnya.

## Fitur Utama

- Melihat total, jumlah catatan, rata-rata harian, dan perubahan dari periode sebelumnya
- Memantau tren serta komposisi pengeluaran berdasarkan kategori
- Membuat, melihat, mengedit, dan menghapus catatan pengeluaran
- Mengunggah bukti pembayaran dalam format gambar atau PDF
- Mengelola kategori pengeluaran
- Mengimpor banyak catatan melalui template Excel
- Mengekspor catatan terfilter ke CSV atau Excel
- Mengunduh ringkasan dashboard dalam bentuk PDF

## Dashboard Pengeluaran

1. Buka **Admin → Pengeluaran**.
2. Pilih periode **Minggu ini**, **Bulan ini**, **Tahun ini**, atau **Rentang custom**.
3. Periksa metrik, grafik tren, komposisi kategori, dan pengeluaran bernilai terbesar.
4. Klik **Generate PDF** untuk mengunduh laporan berdasarkan periode yang sedang aktif.

File PDF akan otomatis terunduh dan mengikuti periode yang sedang dipilih. Gunakan laporan ini untuk ringkasan internal, bukan sebagai laporan pajak atau laporan akuntansi lengkap.

## Mencatat Pengeluaran

1. Buka **Catatan Pengeluaran**.
2. Klik **Tambah Pengeluaran**.
3. Isi tanggal, judul, kategori, jumlah, dan metode pembayaran.
4. Isi vendor atau pemasok serta catatan jika diperlukan.
5. Tarik file bukti pembayaran ke area upload atau klik **Pilih File**.
6. Periksa pratinjau file, lalu klik **Simpan Pengeluaran**.

Bukti pembayaran dapat berupa gambar atau PDF dengan ukuran maksimal 5 MB.

## Mengelola Bukti Pembayaran

- Buka detail pengeluaran untuk melihat bukti yang sudah tersimpan.
- Pada halaman edit, gunakan **Ganti File** untuk mengganti bukti.
- Gunakan **Hapus File** jika bukti lama tidak ingin dipertahankan.
- Gunakan **Pulihkan Bukti Lama** sebelum menyimpan jika penghapusan dibatalkan.

## Filter dan Ekspor Catatan

1. Buka **Catatan Pengeluaran**.
2. Atur rentang tanggal, kategori, metode pembayaran, atau kata kunci.
3. Klik **Filter**.
4. Klik **CSV** atau **Excel** untuk mengekspor hasil sesuai filter aktif.

## Impor dari Excel

1. Buka tab **Impor**.
2. Klik **Unduh Template Excel**.
3. Isi daftar pengeluaran pada template tanpa mengubah judul kolom.
4. Gunakan pilihan kategori dan metode pembayaran yang tersedia pada sheet referensi.
5. Tarik file Excel ke area upload atau klik **Pilih File Excel**.
6. Periksa ringkasan jumlah baris valid dan baris yang perlu diperbaiki.
7. Koreksi data langsung pada tabel pratinjau.
8. Klik **Simpan Baris Valid** setelah seluruh baris yang akan disimpan valid.

Impor mendukung maksimal 500 baris. Bukti pembayaran tidak dapat dimasukkan melalui impor Excel dan harus ditambahkan dari halaman edit masing-masing pengeluaran.

## Mengelola Kategori

1. Buka tab **Kategori**.
2. Tambahkan kategori baru atau edit kategori yang sudah ada.
3. Atur nama, deskripsi, warna, urutan, dan status aktif.
4. Nonaktifkan kategori yang tidak lagi dipakai agar data lama tetap terhubung.

Kategori yang sudah digunakan oleh catatan pengeluaran tidak dapat dihapus. Gunakan status nonaktif untuk mempertahankan riwayat laporan.

## Jika Menu atau Tombol Tidak Tersedia

Setiap akun admin dapat memiliki akses yang berbeda. Jika menu Pengeluaran atau tombol tertentu tidak muncul, hubungi Super Admin untuk meminta akses yang sesuai dengan tugas Anda.

## Catatan Penting

- Pastikan jumlah pengeluaran dimasukkan sebagai nilai positif.
- Gunakan kategori dan nama vendor secara konsisten agar rincian laporan lebih akurat.
- Penghapusan catatan langsung memengaruhi total dan grafik dashboard.
- Dashboard ini hanya merangkum pengeluaran dan belum menghitung laba karena pemasukan tidak dicatat di modul ini.
