import { eventTranslations } from "@/lib/i18n/event";
import { dashboardTranslations } from "@/lib/i18n/dashboard";
import { liveMusicTranslations } from "@/lib/i18n/live-music";
import { menuTranslations } from "@/lib/i18n/menu";
import { reservationTranslations } from "@/lib/i18n/reservation";

const commonTranslations = {
  "meta.title": "Singgah Coffee & Eatery",
  "meta.description": "Kopi, makanan, ruang kerja, live music, dan ruang komunitas di Padang.",
  "brand.short": "Singgah",
  "brand.admin": "Singgah Admin",
  "nav.menu": "Menu",
  "nav.liveMusic": "Live Music",
  "nav.events": "Acara",
  "nav.reservation": "Reservasi",
  "nav.contact": "Kontak",
  "nav.gallery": "Galeri",
  "nav.dashboard": "Dashboard",
  "nav.settings": "Pengaturan",
  "nav.logout": "Logout",
  "nav.bookWa": "Reservasi via WA",
  "nav.viewWebsite": "Lihat Website",
  "home.eyebrow": "Kopi · Makan · Kerja · Musik",
  "home.title": "Singgah Dulu, Menetap Lebih Lama",
  "home.subtitle": "Tempat hangat untuk kopi, makanan, kerja, musik, dan komunitas.",
  "home.cta.menu": "Lihat Menu",
  "home.cta.music": "Musik Malam Ini",
  "home.menuTitle": "Pilihan Menu",
  "home.allMenu": "Semua Menu",
  "home.tonight": "Malam Ini",
  "home.musicFallback": "Jadwal Live Music",
  "home.scheduleFallback": "Cek jadwal terbaru.",
  "home.seeMusic": "Lihat Live Music",
  "home.upcomingEvent": "Acara Terdekat",
  "home.eventFallback": "Acara Komunitas",
  "home.eventEmpty": "Lihat acara yang akan datang.",
  "home.seeEvents": "Lihat Acara",
  "home.ambience": "Suasana",
  "home.ambienceText": "Kopi, obrolan, komunitas, dan malam yang hangat.",
  "home.ready": "Siap Singgah?",
  "home.findUs": "Temukan kami di Padang.",
  "home.reserveWa": "Reservasi via WhatsApp",
  "home.contactLocation": "Kontak & Lokasi",
  "about.eyebrow": "Tentang",
  "about.title": "Tentang Singgah",
  "contact.eyebrow": "Kontak",
  "contact.title": "Temukan kami, hubungi kami, atau langsung mampir.",
  "contact.location": "Lokasi",
  "contact.whatsapp": "WhatsApp",
  "contact.email": "Email",
  "contact.opening": "Jam Buka",
  "contact.admins": "Admin",
  "contact.emptyAdmins": "Kontak admin belum tersedia.",
  "contact.openMaps": "Buka Google Maps",
  "faq.eyebrow": "FAQ",
  "faq.title": "Sebelum bertanya lewat WhatsApp.",
  "gallery.eyebrow": "Galeri",
  "gallery.title": "Cuplikan visual suasana Singgah.",
  "map.eyebrow": "Lokasi",
  "map.title": "Jelajahi Singgah Coffee",
  "map.description": "Lihat lokasi, rute, dan area sekitar Singgah Coffee.",
  "map.placeholderTitle": "Google Maps belum diatur",
  "map.placeholderText": "Tambahkan URL embed Google Maps dari admin settings.",
  "map.openGoogleMaps": "Buka di Google Maps",
  "promos.eyebrow": "Promo",
  "promos.title": "Penawaran yang sedang berjalan.",
  "reservation.eyebrow": "Reservasi",
  "reservation.title": "Reservasi dulu, admin konfirmasi setelahnya.",
  "reservation.description":
    "Pilih area, isi detail kunjungan, lalu admin Singgah akan menghubungi untuk memastikan ketersediaan.",
  "reservation.name": "Nama kamu",
  "reservation.phone": "Nomor WhatsApp",
  "reservation.time": "19:00",
  "reservation.noRoom": "Tanpa ruangan khusus",
  "reservation.notes": "Catatan, area pilihan, detail acara, dan lainnya.",
  "reservation.submit": "Kirim Permintaan Reservasi",
  "reservation.how": "Cara Kerja",
  "reservation.step1": "1. Isi data reservasi.",
  "reservation.step2": "2. Sistem mencatat permintaan dan melakukan validasi keamanan.",
  "reservation.step3": "3. Kamu bisa lanjut chat WhatsApp untuk mempercepat konfirmasi.",
  "reservation.step4": "4. Admin mengecek kondisi lapangan lalu menghubungi kamu.",
  "reservation.type.table": "Reservasi Meja",
  "reservation.type.room": "Ruangan / Work Space",
  "reservation.type.event": "Acara Privat",
  "reservation.type.general": "Pertanyaan Umum",
  "social.eyebrow": "Sosial Media",
  "social.title": "Ikuti cerita terbaru dari Singgah.",
  "social.open": "Buka",
  "workspace.eyebrow": "Work Space",
  "workspace.title": "Kerja, meeting, dan kumpul di ruang yang lebih hangat.",
  "workspace.capacity": "Kapasitas",
  "workspace.reserve": "Reservasi Ruangan",
  "admin.login.eyebrow": "Admin CMS",
  "admin.login.title": "Masuk",
  "admin.login.email": "Email",
  "admin.login.password": "Password",
  "admin.login.error": "Email atau password salah.",
  "admin.login.loading": "Memproses...",
  "admin.dashboard.title": "Dashboard",
  "admin.dashboard.menuItems": "Item Menu",
  "admin.dashboard.soldOut": "Habis",
  "admin.dashboard.upcomingMusic": "Jadwal Musik",
  "admin.dashboard.upcomingEvents": "Acara Terdekat",
  "admin.dashboard.newReservations": "Reservasi Baru",
  "admin.dashboard.activePromos": "Promo Aktif",
  "admin.reservations.title": "Reservasi",
  "admin.reservations.customer": "Customer",
  "admin.reservations.type": "Tipe",
  "admin.reservations.confirm": "Konfirmasi",
  "admin.reservations.waMessage": "Halo {name}, kami dari Singgah Coffee terkait reservasi Anda.",
  "admin.settings.title": "Pengaturan Website",
  "admin.settings.siteName": "Nama website",
  "admin.settings.seoTitle": "Judul SEO",
  "admin.settings.seoDescription": "Deskripsi SEO",
  "admin.settings.footerText": "Teks footer",
  "admin.settings.defaultWhatsapp": "WhatsApp default",
  "admin.settings.contactTitle": "Kontak & Lokasi",
  "admin.settings.contactEmail": "Email kontak",
  "admin.settings.contactWhatsapp": "WhatsApp kontak",
  "admin.settings.address": "Alamat",
  "admin.settings.openingHours": "Jam buka",
  "admin.settings.googleMapsUrl": "URL Google Maps",
  "admin.settings.mapTitle": "Judul peta",
  "admin.settings.mapDescription": "Deskripsi peta",
  "admin.settings.mapEmbedUrl": "URL embed Google Maps",
  "admin.settings.mapThumbnailUrl": "URL thumbnail peta",
  "admin.settings.siteTitle": "SEO & Website",
  "admin.settings.save": "Simpan Pengaturan",
  "table.name": "Nama",
  "table.category": "Kategori",
  "table.price": "Harga",
  "table.status": "Status",
  "table.action": "Aksi",
  "table.event": "Acara",
  "table.date": "Tanggal",
  "table.publishStatus": "Publikasi",
  "table.performer": "Performer",
  "table.customer": "Pelanggan",
  "common.create": "Buat",
  "common.add": "Tambah",
  "common.description": "Deskripsi",
  "common.date": "Tanggal",
  "common.title": "Judul",
  "common.location": "Lokasi",
  "common.back": "Kembali",
  "common.optional": "Opsional",
  "common.save": "Simpan",
  "common.delete": "Hapus",
  "common.status.upcoming": "Akan Datang",
  "common.status.ongoing": "Berlangsung",
  "common.status.finished": "Selesai",
  "common.status.cancelled": "Dibatalkan",
  "common.status.scheduled": "Terjadwal",
  "common.status.draft": "Draft",
  "common.status.published": "Dipublikasi",
  "common.status.new": "Baru",
  "common.status.contacted": "Dihubungi",
  "common.status.confirmed": "Dikonfirmasi",
  "common.status.completed": "Selesai",
} as const;

const id = {
  ...commonTranslations,
  ...dashboardTranslations,
  ...eventTranslations,
  ...liveMusicTranslations,
  ...menuTranslations,
  ...reservationTranslations,
} as const;

export type TranslationKey = keyof typeof id;

export function t(key: TranslationKey) {
  return id[key];
}

export function formatText(key: TranslationKey, values: Record<string, string>) {
  let text: string = t(key);

  for (const [name, value] of Object.entries(values)) {
    text = text.replaceAll(`{${name}}`, value);
  }

  return text;
}

const statusKeys: Record<string, TranslationKey> = {
  UPCOMING: "common.status.upcoming",
  ONGOING: "common.status.ongoing",
  FINISHED: "common.status.finished",
  CANCELLED: "common.status.cancelled",
  SCHEDULED: "common.status.scheduled",
  DRAFT: "common.status.draft",
  PUBLISHED: "common.status.published",
  NEW: "common.status.new",
  CONTACTED: "common.status.contacted",
  CONFIRMED: "common.status.confirmed",
  COMPLETED: "common.status.completed",
};

export function statusLabel(status: string) {
  const key = statusKeys[status];
  return key ? t(key) : status;
}

const reservationTypeLabels: Record<string, TranslationKey> = {
  "Table Booking": "reservation.type.table",
  "Room / Work Space": "reservation.type.room",
  "Private Event": "reservation.type.event",
  "General Inquiry": "reservation.type.general",
};

export function reservationTypeLabel(type: string) {
  const key = reservationTypeLabels[type];
  return key ? t(key) : type;
}
