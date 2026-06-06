# Reservations

Kelola permintaan reservasi yang masuk dari pelanggan melalui form publik `/reservation`.

## Alur Reservasi

```
Pelanggan submit form → Status: NEW
  ↓
Admin menghubungi via WhatsApp → Status: CONTACTED
  ↓
Reservasi dikonfirmasi → Status: CONFIRMED
  ↓
Pelanggan datang → Status: COMPLETED
```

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
- Catatan admin hanya terlihat oleh admin.
