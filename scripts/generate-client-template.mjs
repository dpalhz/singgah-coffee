/**
 * Generate Excel template for client data collection.
 * Run: node scripts/generate-client-template.mjs
 */
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = path.join(__dirname, "..", "docs", "Singgah Coffee - Data Template.xlsx");

function styleHeader(sheet) {
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, size: 11, color: { argb: "FFFFFFFF" } };
  headerRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4A3728" } };
  headerRow.alignment = { vertical: "middle", wrapText: true };
  headerRow.height = 28;

  sheet.columns.forEach((col) => {
    col.width = Math.max(col.width || 12, 16);
  });
}

function addNotes(sheet, notes) {
  const lastRow = sheet.lastRow?.number || 1;
  const noteStart = lastRow + 2;
  const noteCell = sheet.getCell(noteStart, 1);
  noteCell.value = "📝 CATATAN:";
  noteCell.font = { bold: true, size: 11 };

  notes.forEach((note, i) => {
    const cell = sheet.getCell(noteStart + 1 + i, 1);
    cell.value = `• ${note}`;
    cell.font = { italic: true, size: 10, color: { argb: "FF666666" } };
  });
}

function addExample(sheet, row) {
  const r = sheet.addRow(row);
  r.font = { italic: true, color: { argb: "FF888888" } };
  return r;
}

async function main() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Singgah Coffee Dev Team";
  wb.created = new Date();

  // ─── 1. SITE SETTINGS ───
  const siteSetting = wb.addWorksheet("Pengaturan Website");
  siteSetting.columns = [
    { header: "Field", key: "field", width: 25 },
    { header: "Nilai", key: "value", width: 50 },
    { header: "Keterangan", key: "note", width: 40 },
  ];
  styleHeader(siteSetting);
  const siteRows = [
    ["Nama Site", "", "Contoh: Singgah Coffee & Eatery"],
    ["SEO Title", "", "Judul di tab browser & Google (max 60 karakter)"],
    ["SEO Description", "", "Deskripsi untuk Google (max 155 karakter)"],
    ["Footer Text", "", "Contoh: © 2026 Singgah Coffee. All rights reserved."],
    ["Default WhatsApp", "", "Format: 6281234567890 (tanpa + atau spasi)"],
    ["Logo (Link Gambar)", "", "Upload ke Google Drive, share link"],
    ["Favicon (Link Gambar)", "", "Ikon kecil di tab browser (64x64px)"],
    ["Warna Utama", "", "Hex code, contoh: #4A3728"],
  ];
  siteRows.forEach((r) => siteSetting.addRow({ field: r[0], value: r[1], note: r[2] }));
  addNotes(siteSetting, [
    "Kolom 'Nilai' diisi dengan data aktual.",
    "Untuk gambar, berikan link Google Drive / Dropbox yang bisa di-download.",
  ]);

  // ─── 2. CONTACT INFO ───
  const contact = wb.addWorksheet("Kontak & Lokasi");
  contact.columns = [
    { header: "Field", key: "field", width: 25 },
    { header: "Nilai", key: "value", width: 50 },
    { header: "Keterangan", key: "note", width: 40 },
  ];
  styleHeader(contact);
  [
    ["Email", "", "Email bisnis café"],
    ["WhatsApp", "", "Format: 6281234567890"],
    ["Alamat Lengkap", "", "Alamat fisik café"],
    ["Jam Buka", "", "Contoh: 08:00 - 23:00 (Senin-Minggu)"],
    ["Google Maps URL", "", "Link dari Google Maps (klik Share > Copy link)"],
    ["Google Maps Embed URL", "", "Dari Google Maps > Share > Embed a map > salin src URL"],
    ["Judul Peta", "", "Contoh: Lokasi Singgah Coffee"],
    ["Deskripsi Peta", "", "Penjelasan singkat arah lokasi"],
    ["Thumbnail Peta (Link Gambar)", "", "Screenshot Maps atau gambar lokasi"],
  ].forEach((r) => contact.addRow({ field: r[0], value: r[1], note: r[2] }));

  // ─── 3. HERO SLIDES ───
  const hero = wb.addWorksheet("Hero Slides");
  hero.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Judul", key: "title", width: 30 },
    { header: "Subtitle", key: "subtitle", width: 40 },
    { header: "Gambar (Link)", key: "imageUrl", width: 45 },
    { header: "Teks Tombol", key: "buttonText", width: 18 },
    { header: "Link Tombol", key: "buttonLink", width: 30 },
    { header: "Urutan", key: "order", width: 8 },
  ];
  styleHeader(hero);
  addExample(hero, { no: 1, title: "Selamat Datang", subtitle: "Kopi, Kerja, Komunitas", imageUrl: "https://drive.google.com/...", buttonText: "Lihat Menu", buttonLink: "/menu", order: 1 });
  addNotes(hero, [
    "Gambar hero: resolusi minimal 1920x800px, format JPG/PNG.",
    "Bisa lebih dari 1 slide (akan bergantian/carousel).",
    "Link gambar harus bisa di-download langsung (Google Drive: set sharing 'Anyone with link').",
  ]);

  // ─── 4. MENU CATEGORIES ───
  const menuCat = wb.addWorksheet("Kategori Menu");
  menuCat.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Nama Kategori", key: "name", width: 30 },
    { header: "Urutan Tampil", key: "order", width: 14 },
  ];
  styleHeader(menuCat);
  addExample(menuCat, { no: 1, name: "Hot Coffee", order: 1 });
  addExample(menuCat, { no: 2, name: "Cold Brew", order: 2 });
  addExample(menuCat, { no: 3, name: "Non-Coffee", order: 3 });
  addExample(menuCat, { no: 4, name: "Snacks", order: 4 });
  addNotes(menuCat, ["Nama kategori akan tampil sebagai tab di halaman menu publik."]);

  // ─── 5. MENU ITEMS ───
  const menuItem = wb.addWorksheet("Item Menu");
  menuItem.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Kategori", key: "category", width: 18 },
    { header: "Nama Item", key: "name", width: 28 },
    { header: "Deskripsi", key: "description", width: 40 },
    { header: "Harga (Rp)", key: "price", width: 14 },
    { header: "Diskon (%)", key: "discount", width: 12 },
    { header: "Gambar (Link)", key: "imageUrl", width: 45 },
    { header: "Best Seller? (Ya/Tidak)", key: "bestSeller", width: 22 },
    { header: "Promo? (Ya/Tidak)", key: "promo", width: 18 },
    { header: "Urutan", key: "order", width: 8 },
  ];
  styleHeader(menuItem);
  addExample(menuItem, { no: 1, category: "Hot Coffee", name: "Espresso", description: "Single shot espresso dari biji pilihan", price: 18000, discount: 0, imageUrl: "https://drive.google.com/...", bestSeller: "Ya", promo: "Tidak", order: 1 });
  addExample(menuItem, { no: 2, category: "Hot Coffee", name: "Cappuccino", description: "Espresso dengan steamed milk dan foam", price: 25000, discount: 10, imageUrl: "https://drive.google.com/...", bestSeller: "Tidak", promo: "Ya", order: 2 });
  addNotes(menuItem, [
    "Kolom 'Kategori' harus sama persis dengan nama di sheet 'Kategori Menu'.",
    "Harga tanpa titik/koma (angka saja). Contoh: 25000",
    "Diskon dalam persen. Kosongkan atau 0 jika tidak ada diskon.",
    "Gambar menu: minimal 600x600px, format JPG/PNG, background bersih.",
    "Maksimal 5 item Best Seller yang ditampilkan di landing page.",
  ]);

  // ─── 6. EVENTS ───
  const events = wb.addWorksheet("Events");
  events.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Judul Event", key: "title", width: 30 },
    { header: "Deskripsi Singkat", key: "description", width: 40 },
    { header: "Konten Lengkap", key: "body", width: 50 },
    { header: "Tanggal", key: "date", width: 14 },
    { header: "Jam Mulai", key: "startTime", width: 12 },
    { header: "Jam Selesai", key: "endTime", width: 12 },
    { header: "Lokasi", key: "location", width: 25 },
    { header: "Poster (Link)", key: "posterUrl", width: 45 },
    { header: "Link Registrasi", key: "regUrl", width: 35 },
    { header: "WhatsApp PIC", key: "wa", width: 18 },
    { header: "Featured? (Ya/Tidak)", key: "featured", width: 20 },
  ];
  styleHeader(events);
  addExample(events, { no: 1, title: "Workshop Latte Art", description: "Belajar latte art bareng barista", body: "Deskripsi lengkap event...", date: "2026-07-15", startTime: "14:00", endTime: "17:00", location: "Singgah Coffee Lt.2", posterUrl: "https://drive.google.com/...", regUrl: "", wa: "6281234567890", featured: "Ya" });
  addNotes(events, [
    "Tanggal format: YYYY-MM-DD (contoh: 2026-07-15).",
    "Jam format: HH:MM (contoh: 14:00).",
    "Poster event: minimal 800x1200px (portrait), JPG/PNG.",
    "Konten lengkap bisa ditulis panjang, akan diformat di website.",
  ]);

  // ─── 7. EVENT IMAGES (GALLERY per Event) ───
  const eventImg = wb.addWorksheet("Gambar Event");
  eventImg.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Judul Event", key: "event", width: 30 },
    { header: "Gambar (Link)", key: "imageUrl", width: 50 },
    { header: "Keterangan Gambar", key: "alt", width: 30 },
    { header: "Urutan", key: "order", width: 8 },
  ];
  styleHeader(eventImg);
  addExample(eventImg, { no: 1, event: "Workshop Latte Art", imageUrl: "https://drive.google.com/...", alt: "Peserta sedang latihan", order: 1 });
  addNotes(eventImg, [
    "Judul Event harus sama persis dengan yang ada di sheet 'Events'.",
    "Bisa banyak gambar per event.",
  ]);

  // ─── 8. LIVE MUSIC ───
  const music = wb.addWorksheet("Live Music");
  music.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Nama Performer", key: "performer", width: 25 },
    { header: "Genre", key: "genre", width: 18 },
    { header: "Tipe (Routine/Special)", key: "type", width: 22 },
    { header: "Hari (jika Routine)", key: "weekday", width: 20 },
    { header: "Tanggal (jika Special)", key: "date", width: 20 },
    { header: "Jam Mulai", key: "startTime", width: 12 },
    { header: "Jam Selesai", key: "endTime", width: 12 },
    { header: "Poster (Link)", key: "posterUrl", width: 45 },
    { header: "Featured? (Ya/Tidak)", key: "featured", width: 20 },
  ];
  styleHeader(music);
  addExample(music, { no: 1, performer: "Jazz Trio Padang", genre: "Jazz", type: "Routine", weekday: "Jumat", date: "", startTime: "19:00", endTime: "22:00", posterUrl: "https://drive.google.com/...", featured: "Ya" });
  addExample(music, { no: 2, performer: "Akustik Sore", genre: "Acoustic", type: "Special", weekday: "", date: "2026-08-01", startTime: "17:00", endTime: "19:00", posterUrl: "https://drive.google.com/...", featured: "Tidak" });
  addNotes(music, [
    "Tipe 'Routine' = berulang tiap minggu (isi kolom Hari).",
    "Tipe 'Special' = satu kali (isi kolom Tanggal).",
    "Hari: Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, Minggu.",
    "Poster performer: minimal 600x600px.",
  ]);

  // ─── 9. ROOMS ───
  const rooms = wb.addWorksheet("Ruangan");
  rooms.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Nama Ruangan", key: "name", width: 22 },
    { header: "Deskripsi", key: "description", width: 40 },
    { header: "Kapasitas (orang)", key: "capacity", width: 18 },
    { header: "Harga/Jam (Rp)", key: "pricePerHour", width: 16 },
    { header: "Min. Order (Rp)", key: "minOrder", width: 16 },
    { header: "Fasilitas", key: "facilities", width: 35 },
    { header: "Mode Booking (Shared/Private/Keduanya)", key: "mode", width: 35 },
    { header: "Gambar Utama (Link)", key: "imageUrl", width: 45 },
  ];
  styleHeader(rooms);
  addExample(rooms, { no: 1, name: "Co-Working A", description: "Ruang kerja bersama dengan meja panjang", capacity: 12, pricePerHour: 0, minOrder: 30000, facilities: "WiFi, Stop Kontak, AC", mode: "Shared", imageUrl: "https://drive.google.com/..." });
  addExample(rooms, { no: 2, name: "Meeting Room", description: "Ruang meeting privat dengan proyektor", capacity: 8, pricePerHour: 75000, minOrder: 50000, facilities: "WiFi, AC, Proyektor, Whiteboard", mode: "Private", imageUrl: "https://drive.google.com/..." });
  addNotes(rooms, [
    "Harga/Jam: 0 jika gratis (hanya minimum order).",
    "Fasilitas: pisahkan dengan koma.",
    "Mode: 'Shared' = bisa bareng orang lain, 'Private' = eksklusif, 'Keduanya' = dua-duanya bisa.",
  ]);

  // ─── 10. ROOM IMAGES ───
  const roomImg = wb.addWorksheet("Gambar Ruangan");
  roomImg.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Nama Ruangan", key: "room", width: 22 },
    { header: "Gambar (Link)", key: "imageUrl", width: 50 },
    { header: "Keterangan", key: "alt", width: 30 },
    { header: "Urutan", key: "order", width: 8 },
  ];
  styleHeader(roomImg);
  addExample(roomImg, { no: 1, room: "Meeting Room", imageUrl: "https://drive.google.com/...", alt: "Interior meeting room", order: 1 });
  addNotes(roomImg, [
    "Nama Ruangan harus sama persis dengan sheet 'Ruangan'.",
    "Foto ruangan: minimal 800x600px, landscape.",
  ]);

  // ─── 11. ROOM OPERATING HOURS ───
  const roomHours = wb.addWorksheet("Jam Operasional Ruangan");
  roomHours.columns = [
    { header: "Nama Ruangan", key: "room", width: 22 },
    { header: "Hari", key: "day", width: 12 },
    { header: "Jam Buka", key: "open", width: 12 },
    { header: "Jam Tutup", key: "close", width: 12 },
  ];
  styleHeader(roomHours);
  ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"].forEach((day) => {
    addExample(roomHours, { room: "Co-Working A", day, open: "08:00", close: "23:00" });
  });
  addNotes(roomHours, [
    "Isi per ruangan per hari.",
    "Jika tutup di hari tertentu, kosongkan jam buka & tutup.",
  ]);

  // ─── 12. GALLERY ───
  const gallery = wb.addWorksheet("Gallery");
  gallery.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Judul/Caption", key: "title", width: 30 },
    { header: "Kategori", key: "category", width: 18 },
    { header: "Gambar (Link)", key: "imageUrl", width: 50 },
    { header: "Urutan", key: "order", width: 8 },
  ];
  styleHeader(gallery);
  addExample(gallery, { no: 1, title: "Interior Lantai 1", category: "Interior", imageUrl: "https://drive.google.com/...", order: 1 });
  addExample(gallery, { no: 2, title: "Cappuccino Art", category: "Food & Drink", imageUrl: "https://drive.google.com/...", order: 2 });
  addNotes(gallery, [
    "Kategori yang disarankan: Interior, Food & Drink, Events, Ambience, People.",
    "Gambar: minimal 800x600px, JPG/PNG.",
    "Foto terbaik di urutan awal akan tampil di landing page.",
  ]);

  // ─── 13. PROMOS ───
  const promos = wb.addWorksheet("Promo");
  promos.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Judul Promo", key: "title", width: 30 },
    { header: "Deskripsi", key: "description", width: 40 },
    { header: "Tanggal Mulai", key: "startDate", width: 16 },
    { header: "Tanggal Berakhir", key: "endDate", width: 16 },
    { header: "Syarat & Ketentuan", key: "terms", width: 40 },
    { header: "Gambar (Link)", key: "imageUrl", width: 45 },
  ];
  styleHeader(promos);
  addExample(promos, { no: 1, title: "Happy Hour 50%", description: "Diskon 50% semua minuman", startDate: "2026-07-01", endDate: "2026-07-31", terms: "Berlaku 14:00-16:00 setiap hari", imageUrl: "https://drive.google.com/..." });
  addNotes(promos, [
    "Tanggal format: YYYY-MM-DD.",
    "Gambar promo: minimal 800x800px.",
  ]);

  // ─── 14. FAQ ───
  const faq = wb.addWorksheet("FAQ");
  faq.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Pertanyaan", key: "question", width: 45 },
    { header: "Jawaban", key: "answer", width: 60 },
    { header: "Urutan", key: "order", width: 8 },
  ];
  styleHeader(faq);
  addExample(faq, { no: 1, question: "Apakah bisa reservasi online?", answer: "Ya, bisa melalui halaman Reservasi di website kami.", order: 1 });
  addExample(faq, { no: 2, question: "Apakah tersedia WiFi?", answer: "Ya, WiFi gratis tersedia di semua area.", order: 2 });
  addNotes(faq, ["Urutkan dari yang paling sering ditanyakan."]);

  // ─── 15. SOCIAL LINKS ───
  const social = wb.addWorksheet("Social Media");
  social.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Platform", key: "platform", width: 18 },
    { header: "Username", key: "username", width: 25 },
    { header: "URL Profil", key: "url", width: 45 },
    { header: "Urutan", key: "order", width: 8 },
  ];
  styleHeader(social);
  addExample(social, { no: 1, platform: "Instagram", username: "@singgahcoffee", url: "https://instagram.com/singgahcoffee", order: 1 });
  addExample(social, { no: 2, platform: "TikTok", username: "@singgahcoffee", url: "https://tiktok.com/@singgahcoffee", order: 2 });
  addNotes(social, ["Platform: Instagram, TikTok, Facebook, YouTube, Twitter/X, dll."]);

  // ─── 16. ABOUT ───
  const about = wb.addWorksheet("Tentang Kami");
  about.columns = [
    { header: "Field", key: "field", width: 25 },
    { header: "Nilai", key: "value", width: 60 },
    { header: "Keterangan", key: "note", width: 35 },
  ];
  styleHeader(about);
  [
    ["Judul", "", "Contoh: Tentang Singgah Coffee"],
    ["Konten", "", "Cerita tentang café (bisa panjang, 2-3 paragraf)"],
    ["Gambar (Link)", "", "Foto café/tim, min 800x600px"],
  ].forEach((r) => about.addRow({ field: r[0], value: r[1], note: r[2] }));

  // ─── PANDUAN SHEET ───
  const guide = wb.addWorksheet("⚠️ PANDUAN PENGISIAN");
  guide.columns = [
    { header: "Panduan", key: "text", width: 90 },
  ];
  styleHeader(guide);
  [
    "📋 PANDUAN PENGISIAN DATA — Singgah Coffee & Eatery",
    "",
    "1. Setiap sheet = satu kategori data. Silakan isi sesuai kebutuhan.",
    "2. Baris contoh (tulisan miring abu-abu) bisa dihapus/ditimpa.",
    "3. Kolom 'Gambar (Link)' diisi dengan LINK yang bisa di-download.",
    "",
    "   CARA UPLOAD GAMBAR:",
    "   a. Upload gambar ke Google Drive.",
    "   b. Klik kanan file → Share → 'Anyone with the link' → Copy link.",
    "   c. Paste link tersebut di kolom 'Gambar (Link)'.",
    "   d. Atau bisa pakai Dropbox / WeTransfer.",
    "",
    "4. FORMAT GAMBAR YANG DITERIMA: JPG, PNG, WebP",
    "",
    "5. UKURAN GAMBAR YANG DISARANKAN:",
    "   • Hero Slide: 1920 x 800px (landscape lebar)",
    "   • Menu Item: 600 x 600px (square)",
    "   • Event Poster: 800 x 1200px (portrait)",
    "   • Gallery: 800 x 600px (landscape)",
    "   • Room: 800 x 600px (landscape)",
    "   • Logo: 200 x 200px (square, transparan)",
    "",
    "6. Jangan mengubah nama kolom (header baris pertama).",
    "7. Kolom 'Urutan' = angka urutan tampil di website (1 = paling atas).",
    "8. Tanggal selalu format: YYYY-MM-DD (contoh: 2026-07-15).",
    "9. Jam selalu format: HH:MM (contoh: 14:00).",
    "",
    "❓ Ada pertanyaan? Hubungi tim developer.",
  ].forEach((text) => guide.addRow({ text }));
  guide.getColumn(1).width = 90;

  // Move guide sheet to first position
  wb.removeWorksheet(guide.id);
  const guideNew = wb.addWorksheet("⚠️ PANDUAN PENGISIAN", { properties: { tabColor: { argb: "FFFF0000" } } });
  guideNew.columns = [{ header: "Panduan", key: "text", width: 90 }];
  styleHeader(guideNew);
  [
    "📋 PANDUAN PENGISIAN DATA — Singgah Coffee & Eatery",
    "",
    "1. Setiap sheet = satu kategori data. Silakan isi sesuai kebutuhan.",
    "2. Baris contoh (tulisan miring abu-abu) bisa dihapus/ditimpa.",
    "3. Kolom 'Gambar (Link)' diisi dengan LINK yang bisa di-download.",
    "",
    "   CARA UPLOAD GAMBAR:",
    "   a. Upload gambar ke Google Drive.",
    "   b. Klik kanan file → Share → 'Anyone with the link' → Copy link.",
    "   c. Paste link tersebut di kolom 'Gambar (Link)'.",
    "   d. Atau bisa pakai Dropbox / WeTransfer.",
    "",
    "4. FORMAT GAMBAR YANG DITERIMA: JPG, PNG, WebP",
    "",
    "5. UKURAN GAMBAR YANG DISARANKAN:",
    "   • Hero Slide: 1920 x 800px (landscape lebar)",
    "   • Menu Item: 600 x 600px (square)",
    "   • Event Poster: 800 x 1200px (portrait)",
    "   • Gallery: 800 x 600px (landscape)",
    "   • Room: 800 x 600px (landscape)",
    "   • Logo: 200 x 200px (square, transparan)",
    "",
    "6. Jangan mengubah nama kolom (header baris pertama).",
    "7. Kolom 'Urutan' = angka urutan tampil di website (1 = paling atas).",
    "8. Tanggal selalu format: YYYY-MM-DD (contoh: 2026-07-15).",
    "9. Jam selalu format: HH:MM (contoh: 14:00).",
    "",
    "❓ Ada pertanyaan? Hubungi tim developer.",
  ].forEach((text) => guideNew.addRow({ text }));

  await wb.xlsx.writeFile(OUTPUT);
  console.log(`✅ Template berhasil dibuat: ${OUTPUT}`);
}

main().catch(console.error);
