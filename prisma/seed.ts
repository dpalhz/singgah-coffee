import { existsSync } from "node:fs";
import { config as loadEnv } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const envFile = process.env.NODE_ENV === "production" ? ".env.production" : ".env.development";

if (existsSync(envFile)) {
  loadEnv({ path: envFile });
} else {
  loadEnv();
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
const img = (q: string) => `https://images.unsplash.com/${q}?auto=format&fit=crop&w=1400&q=80`;
const wikimediaImage = (fileName: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=1400`;
const address =
  "Jl. Belanti Bar. No.16, Lolong Belanti, Kec. Padang Utara, Kota Padang, Sumatera Barat, Indonesia";
const googleMapsUrl =
  "https://www.google.com/maps/place/Singgah+coffee+and+eatery/@-0.918951,100.3498744,17z/data=!3m1!4b1!4m6!3m5!1s0x2fd4b931dd49686b:0x5595455ac90e2106!8m2!3d-0.918951!4d100.3524493!16s%2Fg%2F11kk1t2rw3?entry=ttu";
const googleMapsEmbedUrl = "https://www.google.com/maps?q=-0.918951,100.3524493&z=17&output=embed";
const landingWidgets = [
  {
    key: "hero",
    label: "Hero",
    description: "Banner utama dengan headline, CTA menu/reservasi, dan gambar hero.",
    displayOrder: 1,
    templateKey: "classic",
    isEnabled: true,
  },
  {
    key: "categoryBar",
    label: "Category Bar",
    description: "Shortcut kategori untuk menu, live music, dan event di bawah hero.",
    displayOrder: 2,
    templateKey: "default",
    isEnabled: true,
  },
  {
    key: "highlights",
    label: "Highlight Info",
    description: "Kartu ringkas dari slide hero untuk menonjolkan pesan utama.",
    displayOrder: 3,
    templateKey: "default",
    isEnabled: true,
  },
  {
    key: "featuredMenu",
    label: "Menu Pilihan",
    description: "Produk menu unggulan, bestseller, dan promo dari data menu.",
    displayOrder: 4,
    templateKey: "default",
    isEnabled: true,
  },
  {
    key: "musicEvents",
    label: "Live Music & Event",
    description: "Ringkasan jadwal live music dan event terdekat.",
    displayOrder: 5,
    templateKey: "default",
    isEnabled: true,
  },
  {
    key: "gallery",
    label: "Gallery",
    description: "Foto suasana dari data galeri aktif.",
    displayOrder: 6,
    templateKey: "default",
    isEnabled: true,
  },
  {
    key: "feedback",
    label: "Feedback Pelanggan",
    description: "Review pelanggan dengan rating bintang dan marquee dua baris.",
    displayOrder: 7,
    templateKey: "horizon",
    isEnabled: true,
  },
  {
    key: "reserveCta",
    label: "Reservasi CTA",
    description: "Ajakan reservasi dan tombol kontak/lokasi di akhir landing page.",
    displayOrder: 8,
    templateKey: "default",
    isEnabled: true,
  },
];

const rbacModules = [
  {
    key: "dashboard",
    name: "Dashboard",
    description: "Ringkasan metrik dan aktivitas operasional admin.",
    permissions: [
      ["Lihat Dashboard", "admin.dashboard.view", "Mengizinkan melihat dashboard admin."],
    ],
  },
  {
    key: "menu",
    name: "Manajemen Menu",
    description: "Kategori menu, item menu, harga, promo, dan ketersediaan.",
    permissions: [
      ["Lihat Daftar Menu", "admin.menu.list", "Mengizinkan melihat daftar menu."],
      ["Lihat Detail Menu", "admin.menu.detail", "Mengizinkan melihat detail menu."],
      ["Buat Menu", "admin.menu.create", "Mengizinkan membuat item dan kategori menu."],
      ["Edit Menu", "admin.menu.edit", "Mengizinkan mengubah item dan kategori menu."],
      ["Hapus Menu", "admin.menu.delete", "Mengizinkan menghapus item dan kategori menu."],
    ],
  },
  {
    key: "live-music",
    name: "Manajemen Live Music",
    description: "Jadwal live music rutin dan spesial.",
    permissions: [
      [
        "Lihat Daftar Live Music",
        "admin.live-music.list",
        "Mengizinkan melihat daftar jadwal live music.",
      ],
      [
        "Lihat Detail Live Music",
        "admin.live-music.detail",
        "Mengizinkan melihat detail jadwal live music.",
      ],
      ["Buat Live Music", "admin.live-music.create", "Mengizinkan membuat jadwal live music."],
      ["Edit Live Music", "admin.live-music.edit", "Mengizinkan mengubah jadwal live music."],
      ["Hapus Live Music", "admin.live-music.delete", "Mengizinkan menghapus jadwal live music."],
    ],
  },
  {
    key: "events",
    name: "Manajemen Event",
    description: "Event publik, halaman detail event, publikasi, dan media event.",
    permissions: [
      ["Lihat Daftar Event", "admin.event.list", "Mengizinkan melihat daftar event."],
      ["Lihat Detail Event", "admin.event.detail", "Mengizinkan melihat detail event."],
      ["Buat Event", "admin.event.create", "Mengizinkan membuat event."],
      ["Edit Event", "admin.event.edit", "Mengizinkan mengubah event."],
      ["Hapus Event", "admin.event.delete", "Mengizinkan menghapus event."],
      ["Publikasi Event", "admin.event.publish", "Mengizinkan publikasi dan unpublikasi event."],
    ],
  },
  {
    key: "reservations",
    name: "Manajemen Reservasi",
    description: "Antrean reservasi, permintaan customer, dan perubahan status.",
    permissions: [
      ["Lihat Daftar Reservasi", "admin.reservation.list", "Mengizinkan melihat daftar reservasi."],
      [
        "Lihat Detail Reservasi",
        "admin.reservation.detail",
        "Mengizinkan melihat detail reservasi.",
      ],
      [
        "Edit Reservasi",
        "admin.reservation.edit",
        "Mengizinkan mengubah status dan catatan reservasi.",
      ],
      ["Hapus Reservasi", "admin.reservation.delete", "Mengizinkan menghapus reservasi."],
    ],
  },
  {
    key: "rooms",
    name: "Manajemen Ruangan",
    description: "Ruangan, kapasitas, opsi booking, dan media ruangan.",
    permissions: [
      ["Lihat Daftar Ruangan", "admin.room.list", "Mengizinkan melihat daftar ruangan."],
      ["Lihat Detail Ruangan", "admin.room.detail", "Mengizinkan melihat detail ruangan."],
      ["Buat Ruangan", "admin.room.create", "Mengizinkan membuat ruangan."],
      ["Edit Ruangan", "admin.room.edit", "Mengizinkan mengubah ruangan."],
      ["Hapus Ruangan", "admin.room.delete", "Mengizinkan menghapus ruangan."],
    ],
  },
  {
    key: "gallery",
    name: "Manajemen Galeri",
    description: "Media galeri publik dan urutan tampil.",
    permissions: [
      ["Lihat Daftar Galeri", "admin.gallery.list", "Mengizinkan melihat daftar galeri."],
      ["Lihat Detail Galeri", "admin.gallery.detail", "Mengizinkan melihat detail galeri."],
      ["Buat Galeri", "admin.gallery.create", "Mengizinkan membuat item galeri."],
      ["Edit Galeri", "admin.gallery.edit", "Mengizinkan mengubah item galeri."],
      ["Hapus Galeri", "admin.gallery.delete", "Mengizinkan menghapus item galeri."],
    ],
  },
  {
    key: "feedback",
    name: "Manajemen Feedback",
    description: "Feedback dan testimoni customer.",
    permissions: [
      [
        "Lihat Daftar Feedback",
        "admin.feedback.list",
        "Mengizinkan melihat daftar feedback customer.",
      ],
      ["Lihat Detail Feedback", "admin.feedback.detail", "Mengizinkan melihat detail feedback."],
      ["Buat Feedback", "admin.feedback.create", "Mengizinkan membuat feedback."],
      ["Edit Feedback", "admin.feedback.edit", "Mengizinkan mengubah feedback."],
      ["Hapus Feedback", "admin.feedback.delete", "Mengizinkan menghapus feedback."],
    ],
  },
  {
    key: "expenses",
    name: "Manajemen Pengeluaran",
    description: "Dashboard, catatan, kategori, laporan, dan impor pengeluaran operasional.",
    permissions: [
      [
        "Lihat Dashboard Pengeluaran",
        "admin.expense.dashboard.view",
        "Mengizinkan melihat dashboard dan metrik pengeluaran.",
      ],
      [
        "Lihat Rincian Pengeluaran",
        "admin.expense.breakdown.view",
        "Mengizinkan melihat rincian visual pengeluaran.",
      ],
      [
        "Lihat Daftar Pengeluaran",
        "admin.expense.list",
        "Mengizinkan melihat catatan pengeluaran.",
      ],
      [
        "Lihat Detail Pengeluaran",
        "admin.expense.detail",
        "Mengizinkan melihat detail pengeluaran.",
      ],
      ["Buat Pengeluaran", "admin.expense.create", "Mengizinkan membuat pengeluaran."],
      ["Edit Pengeluaran", "admin.expense.edit", "Mengizinkan mengubah pengeluaran."],
      ["Hapus Pengeluaran", "admin.expense.delete", "Mengizinkan menghapus pengeluaran."],
      ["Ekspor Pengeluaran", "admin.expense.export", "Mengizinkan ekspor Excel atau CSV."],
      ["Impor Pengeluaran", "admin.expense.import", "Mengizinkan impor pengeluaran dari Excel."],
      [
        "Unduh Template Pengeluaran",
        "admin.expense.template.download",
        "Mengizinkan mengunduh template impor Excel.",
      ],
      [
        "Buat PDF Pengeluaran",
        "admin.expense.pdf.generate",
        "Mengizinkan membuat laporan PDF dashboard pengeluaran.",
      ],
      [
        "Lihat Kategori Pengeluaran",
        "admin.expense-category.list",
        "Mengizinkan melihat kategori pengeluaran.",
      ],
      [
        "Buat Kategori Pengeluaran",
        "admin.expense-category.create",
        "Mengizinkan membuat kategori pengeluaran.",
      ],
      [
        "Edit Kategori Pengeluaran",
        "admin.expense-category.edit",
        "Mengizinkan mengubah kategori pengeluaran.",
      ],
      [
        "Hapus Kategori Pengeluaran",
        "admin.expense-category.delete",
        "Mengizinkan menghapus kategori pengeluaran yang belum digunakan.",
      ],
    ],
  },
  {
    key: "faq",
    name: "Manajemen FAQ",
    description: "Pertanyaan dan jawaban yang sering ditanyakan.",
    permissions: [
      ["Lihat Daftar FAQ", "admin.faq.list", "Mengizinkan melihat daftar FAQ."],
      ["Lihat Detail FAQ", "admin.faq.detail", "Mengizinkan melihat detail FAQ."],
      ["Buat FAQ", "admin.faq.create", "Mengizinkan membuat FAQ."],
      ["Edit FAQ", "admin.faq.edit", "Mengizinkan mengubah FAQ."],
      ["Hapus FAQ", "admin.faq.delete", "Mengizinkan menghapus FAQ."],
    ],
  },
  {
    key: "landing",
    name: "Manajemen Landing Page",
    description: "Widget landing page, template, dan visibilitas.",
    permissions: [
      [
        "Lihat Landing Page",
        "admin.landing.detail",
        "Mengizinkan melihat pengaturan landing page.",
      ],
      ["Edit Landing Page", "admin.landing.edit", "Mengizinkan mengubah widget landing page."],
    ],
  },
  {
    key: "panels",
    name: "Manajemen Panel",
    description: "Visibilitas dan urutan panel navigasi publik.",
    permissions: [
      ["Lihat Daftar Panel", "admin.panel.list", "Mengizinkan melihat daftar panel publik."],
      ["Edit Panel", "admin.panel.edit", "Mengizinkan mengubah pengaturan panel publik."],
    ],
  },
  {
    key: "settings",
    name: "Pengaturan",
    description: "Pengaturan site, link sosial, kontak, embed peta, dan branding.",
    permissions: [
      ["Lihat Pengaturan", "admin.settings.detail", "Mengizinkan melihat pengaturan site."],
      ["Edit Pengaturan", "admin.settings.edit", "Mengizinkan mengubah pengaturan site."],
    ],
  },
  {
    key: "rbac",
    name: "Manajemen Pengguna",
    description: "Role, hak akses, modul, akun admin, dan log audit.",
    permissions: [
      [
        "Lihat Ringkasan Manajemen Pengguna",
        "admin.rbac.dashboard.view",
        "Mengizinkan melihat ringkasan manajemen pengguna.",
      ],
      ["Lihat Daftar Role", "admin.rbac.role.list", "Mengizinkan melihat daftar role."],
      ["Lihat Detail Role", "admin.rbac.role.detail", "Mengizinkan melihat detail role."],
      ["Buat Role", "admin.rbac.role.create", "Mengizinkan membuat role."],
      ["Edit Role", "admin.rbac.role.edit", "Mengizinkan mengubah role dan penugasan role."],
      ["Hapus Role", "admin.rbac.role.delete", "Mengizinkan menghapus role."],
      [
        "Lihat Daftar Hak Akses",
        "admin.rbac.permission.list",
        "Mengizinkan melihat daftar hak akses.",
      ],
      [
        "Lihat Detail Hak Akses",
        "admin.rbac.permission.detail",
        "Mengizinkan melihat detail hak akses.",
      ],
      ["Buat Hak Akses", "admin.rbac.permission.create", "Mengizinkan membuat hak akses."],
      ["Edit Hak Akses", "admin.rbac.permission.edit", "Mengizinkan mengubah hak akses."],
      ["Hapus Hak Akses", "admin.rbac.permission.delete", "Mengizinkan menghapus hak akses."],
      ["Lihat Daftar Modul", "admin.rbac.module.list", "Mengizinkan melihat daftar modul."],
      ["Lihat Detail Modul", "admin.rbac.module.detail", "Mengizinkan melihat detail modul."],
      ["Buat Modul", "admin.rbac.module.create", "Mengizinkan membuat modul."],
      ["Edit Modul", "admin.rbac.module.edit", "Mengizinkan mengubah modul dan bundle hak akses."],
      ["Hapus Modul", "admin.rbac.module.delete", "Mengizinkan menghapus modul."],
      [
        "Lihat Akun Admin",
        "admin.rbac.user-assignment.list",
        "Mengizinkan melihat penugasan role akun.",
      ],
      [
        "Buat Akun Admin",
        "admin.rbac.user-assignment.create",
        "Mengizinkan Super Admin membuat akun admin biasa.",
      ],
      ["Edit Akun Admin", "admin.rbac.user-assignment.edit", "Mengizinkan memasang role ke akun."],
      ["Lihat Log Audit", "admin.rbac.audit-log.list", "Mengizinkan melihat log audit akses."],
    ],
  },
] as const;

const customerFeedbacks = [
  {
    customerName: "Dilla Putri",
    customerRole: "Regular customer",
    avatarUrl: img("photo-1494790108377-be9c29b29330"),
    quote:
      "Tempatnya nyaman buat kerja sore. Kopinya konsisten, makanan cepat keluar, dan staff selalu responsif.",
    rating: 5,
    highlight: "Work friendly",
    displayOrder: 1,
    isFeatured: true,
    isActive: true,
  },
  {
    customerName: "Raka Pratama",
    customerRole: "Remote worker",
    avatarUrl: img("photo-1500648767791-00dcc994a43e"),
    quote:
      "WiFi stabil, meja enak untuk laptop, dan ambience malamnya tetap tenang walau cafe ramai.",
    rating: 5,
    highlight: "WiFi stabil",
    displayOrder: 2,
    isFeatured: true,
    isActive: true,
  },
  {
    customerName: "Nabila Sari",
    customerRole: "Mahasiswa",
    avatarUrl: img("photo-1534528741775-53994a69daeb"),
    quote:
      "Suka banget sama pilihan snack dan cold coffee-nya. Cocok buat diskusi tugas tanpa terasa kaku.",
    rating: 5,
    highlight: "Cold coffee",
    displayOrder: 3,
    isFeatured: true,
    isActive: true,
  },
  {
    customerName: "Fajar Nugraha",
    customerRole: "Music night guest",
    avatarUrl: img("photo-1506794778202-cad84cf45f1d"),
    quote:
      "Live music-nya hangat, sound tidak menusuk, dan masih nyaman buat ngobrol. Vibes Singgah beda.",
    rating: 5,
    highlight: "Live music",
    displayOrder: 4,
    isFeatured: false,
    isActive: true,
  },
  {
    customerName: "Meutia Rahman",
    customerRole: "Family dinner",
    avatarUrl: img("photo-1544005313-94ddf0286df2"),
    quote:
      "Reservasi dibantu cepat lewat WhatsApp. Datang bareng keluarga, tempat sudah disiapkan rapi.",
    rating: 5,
    highlight: "Reservasi rapi",
    displayOrder: 5,
    isFeatured: false,
    isActive: true,
  },
  {
    customerName: "Arief Hidayat",
    customerRole: "Komunitas kreatif",
    avatarUrl: img("photo-1507003211169-0a1dd7228f2d"),
    quote:
      "Beberapa kali bikin meet-up kecil di sini. Timnya komunikatif dan layout ruangnya fleksibel.",
    rating: 5,
    highlight: "Komunitas",
    displayOrder: 6,
    isFeatured: false,
    isActive: true,
  },
  {
    customerName: "Citra Amelia",
    customerRole: "Weekend visitor",
    avatarUrl: img("photo-1438761681033-6461ffad8d80"),
    quote:
      "Pencahayaan dan interiornya cantik buat foto, tapi tetap terasa homey. Dessert-nya juga enak.",
    rating: 5,
    highlight: "Ambience",
    displayOrder: 7,
    isFeatured: false,
    isActive: true,
  },
  {
    customerName: "Bagas Wicaksono",
    customerRole: "Coffee explorer",
    avatarUrl: img("photo-1519085360753-af0119f7cbe7"),
    quote:
      "Baristanya mau jelasin rasa kopi dengan santai. Buat yang suka eksplor menu, ini tempat pas.",
    rating: 5,
    highlight: "Coffee bar",
    displayOrder: 8,
    isFeatured: false,
    isActive: true,
  },
];

async function seedRbac() {
  const permissionByAccessKey = new Map<string, { id: string }>();
  const moduleByKey = new Map<string, { id: string }>();

  for (const moduleSeed of rbacModules) {
    const rbacModule = await prisma.module.upsert({
      where: { key: moduleSeed.key },
      update: {
        name: moduleSeed.name,
        description: moduleSeed.description,
      },
      create: {
        key: moduleSeed.key,
        name: moduleSeed.name,
        description: moduleSeed.description,
      },
      select: { id: true },
    });

    moduleByKey.set(moduleSeed.key, rbacModule);

    const permissionIds: string[] = [];
    for (const [name, accessKey, description] of moduleSeed.permissions) {
      const permission = await prisma.permission.upsert({
        where: { accessKey },
        update: { name, description },
        create: { name, accessKey, description },
        select: { id: true },
      });
      permissionByAccessKey.set(accessKey, permission);
      permissionIds.push(permission.id);
    }

    await prisma.modulePermission.deleteMany({ where: { moduleId: rbacModule.id } });
    if (permissionIds.length) {
      await prisma.modulePermission.createMany({
        data: permissionIds.map((permissionId) => ({
          moduleId: rbacModule.id,
          permissionId,
        })),
        skipDuplicates: true,
      });
    }
  }

  const exampleRoles = [
    {
      name: "Event Admin",
      description: "Can manage event content except deleting events.",
      moduleKeys: ["events"],
      deniedAccessKeys: ["admin.event.delete"],
    },
    {
      name: "Content Manager",
      description: "Can manage public-facing content modules.",
      moduleKeys: ["menu", "gallery", "faq", "landing", "panels"],
      deniedAccessKeys: [],
    },
    {
      name: "Customer Support",
      description: "Can handle reservations and review customer feedback.",
      moduleKeys: ["reservations", "feedback"],
      deniedAccessKeys: ["admin.feedback.delete", "admin.reservation.delete"],
    },
  ];

  for (const roleSeed of exampleRoles) {
    const existing = await prisma.role.findUnique({
      where: { name: roleSeed.name },
      select: { id: true },
    });
    if (existing) continue;

    const role = await prisma.role.create({
      data: {
        name: roleSeed.name,
        description: roleSeed.description,
      },
      select: { id: true },
    });

    const moduleIds = roleSeed.moduleKeys
      .map((key) => moduleByKey.get(key)?.id)
      .filter(Boolean) as string[];

    if (moduleIds.length) {
      await prisma.roleModule.createMany({
        data: moduleIds.map((moduleId) => ({ roleId: role.id, moduleId })),
      });
    }

    const denyPermissionIds = roleSeed.deniedAccessKeys
      .map((accessKey) => permissionByAccessKey.get(accessKey)?.id)
      .filter(Boolean) as string[];

    if (denyPermissionIds.length) {
      await prisma.rolePermission.createMany({
        data: denyPermissionIds.map((permissionId) => ({
          roleId: role.id,
          permissionId,
          effect: "DENY",
        })),
      });
    }
  }
}

async function main() {
  const passwordHash = await bcrypt.hash("Password@123", 12);
  await prisma.adminUser.upsert({
    where: { email: "admin@singgahcoffee.test" },
    update: {},
    create: {
      name: "Singgah Admin",
      email: "admin@singgahcoffee.test",
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });
  await seedRbac();
  await prisma.siteSetting.deleteMany();
  await prisma.siteSetting.create({
    data: {
      siteName: "Singgah Coffee & Eatery",
      seoTitle: "Singgah Coffee & Eatery",
      seoDescription: "Kopi, makanan, work space, live music, dan ruang komunitas di Padang.",
      footerText: "Singgah dulu, menetap lebih lama.",
      defaultWhatsapp: "6282114140822",
    },
  });
  await prisma.landingWidget.deleteMany();
  await prisma.landingWidget.createMany({ data: landingWidgets });
  await prisma.customerFeedback.deleteMany();
  await prisma.customerFeedback.createMany({ data: customerFeedbacks });
  await prisma.expense.deleteMany();
  await prisma.expenseCategory.deleteMany();
  await prisma.expenseCategory.createMany({
    data: [
      { name: "Bahan Baku", slug: "ingredients", color: "#B45309", displayOrder: 1 },
      { name: "Kemasan", slug: "packaging", color: "#0369A1", displayOrder: 2 },
      { name: "Utilitas", slug: "utilities", color: "#7C3AED", displayOrder: 3 },
      { name: "Sewa", slug: "rent", color: "#BE123C", displayOrder: 4 },
      { name: "Gaji", slug: "payroll", color: "#15803D", displayOrder: 5 },
      { name: "Pemeliharaan", slug: "maintenance", color: "#475569", displayOrder: 6 },
      { name: "Pemasaran", slug: "marketing", color: "#C026D3", displayOrder: 7 },
      { name: "Acara", slug: "event", color: "#EA580C", displayOrder: 8 },
      { name: "Operasional", slug: "operations", color: "#0F766E", displayOrder: 9 },
      { name: "Lainnya", slug: "other", color: "#64748B", displayOrder: 10 },
    ],
  });
  await prisma.contactInfo.deleteMany();
  await prisma.contactInfo.create({
    data: {
      email: "hello@singgahcoffee.test",
      whatsapp: "6282114140822",
      address,
      googleMapsUrl,
      openingHours: "Setiap hari, 10.00 - 03.00",
    },
  });
  await prisma.heroSlide.deleteMany();
  await prisma.heroSlide.createMany({
    data: [
      {
        title: "Singgah Dulu, Menetap Lebih Lama",
        subtitle: "Kopi, makanan, work space, live music, dan ruang komunitas di Padang.",
        imageUrl: img("photo-1495474472287-4d71bcdd2085"),
        buttonText: "Lihat Menu",
        buttonLink: "/menu",
        displayOrder: 1,
      },
      {
        title: "Live Music Setiap Malam",
        subtitle: "Cek performer malam ini dan jadwal mingguan.",
        imageUrl: img("photo-1501386761578-eac5c94b800a"),
        buttonText: "Lihat Jadwal",
        buttonLink: "/live-music",
        displayOrder: 2,
      },
    ],
  });
  await prisma.aboutContent.deleteMany();
  await prisma.aboutContent.create({
    data: {
      title: "Tempat Hangat untuk Berhenti Sejenak",
      content:
        "Singgah Coffee & Eatery dibuat untuk orang yang butuh kopi enak, makanan yang nyaman, area kerja produktif, dan malam yang berkesan dengan live music.",
      imageUrl: img("photo-1517248135467-4c7edcad34c4"),
    },
  });
  await prisma.menuItem.deleteMany();
  await prisma.menuCategory.deleteMany();

  const menuCategories = [
    { key: "mainCourse", name: "Main Course", slug: "main-course" },
    { key: "friedRice", name: "Fried Rice", slug: "fried-rice" },
    { key: "noodle", name: "Noodle", slug: "noodle" },
    { key: "snack", name: "Snack", slug: "snack" },
    { key: "kopiSusu", name: "Kopi Susu Variant", slug: "kopi-susu-variant" },
    { key: "mocktail", name: "Mocktail", slug: "mocktail" },
    { key: "tea", name: "Tea Variant", slug: "tea-variant" },
    { key: "milkBased", name: "Milk Based", slug: "milk-based" },
    { key: "coffee", name: "Coffee", slug: "coffee" },
  ] as const;
  type MenuCategoryKey = (typeof menuCategories)[number]["key"];
  type MenuSeedItem = {
    categoryKey: MenuCategoryKey;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
    isBestSeller?: boolean;
    isPromo?: boolean;
    discountPercent?: number;
  };

  const menuImage = {
    ricePlate: wikimediaImage("Ayam Geprek Uyat.jpg"),
    beefRice: wikimediaImage("Dendeng Batokok Lado Hijau.jpg"),
    katsu: wikimediaImage("Chicken katsu.JPG"),
    soup: wikimediaImage("Soto ayam.JPG"),
    chickenCream: wikimediaImage(
      "Chicken and asparagus and mashed potatoes served on a plate at a restaurant in Maryland.JPG",
    ),
    friedRice: wikimediaImage("Nasi Goreng Kampung.jpg"),
    noodles: wikimediaImage("Mi Goreng GM.jpg"),
    noodleSoup: wikimediaImage("Mi Goreng GM.jpg"),
    snack: wikimediaImage("Chicken Popcorn.jpg"),
    friedChicken: wikimediaImage("Chicken Popcorn.jpg"),
    fries: wikimediaImage("Truffle oil french fries (33024792848).jpg"),
    toast: wikimediaImage("Roti bakar kekinian.jpg"),
    kopiSusu: wikimediaImage("Iced Coffee Cream Latte - CK Bistro 2024-06-23.jpg"),
    latte: wikimediaImage("Caffe Latte at Pulse Cafe.jpg"),
    blackCoffee: wikimediaImage("A small cup of coffee.JPG"),
    icedCoffee: wikimediaImage("Iced Coffee Cream Latte - CK Bistro 2024-06-23.jpg"),
    mocktail: wikimediaImage(
      'Mocktails ("Virgin mojito" and "Fresh") - Le Moulin de la Galette, Bayeux 2025-03-25.jpg',
    ),
    tea: wikimediaImage("Iced Lemon Tea - MOGUMOGU 2024-08-16.jpg"),
    milk: wikimediaImage("Chocolate Milkshake (51513436940).jpg"),
    matcha: wikimediaImage("Matcha tea latte with rosetta latte art.jpg"),
    dendeng: wikimediaImage("Dendeng Batokok Lado Hijau.jpg"),
    ayamGeprek: wikimediaImage("Ayam Geprek Uyat.jpg"),
    ayamRica: wikimediaImage("Ayam geprek pedas.jpg"),
    ayamLalap: wikimediaImage("Ayam goreng lado hijau.JPG"),
    ayamBumbu: wikimediaImage("Ayam lado hijau.jpg"),
    ayamKrispiLadaHitam: wikimediaImage("Ayam geprek.jpg"),
    ayamSausSinggah: wikimediaImage("Ayam Geprek Uyat.jpg"),
    ayamSausPedas: wikimediaImage("Ayam geprek pedas.jpg"),
    ayamSausKecap: wikimediaImage("Ayam goreng lado hijau.JPG"),
    bistikUdang: wikimediaImage(
      "Skrimp Shack fried shrimp dinner with french fries in styrofoam.jpg",
    ),
    chickenKatsuNasi: wikimediaImage("Chicken katsu.JPG"),
    chickenKatsuKentang: wikimediaImage("Chicken katsu.JPG"),
    bistikAyam: wikimediaImage(
      "Chicken and asparagus and mashed potatoes served on a plate at a restaurant in Maryland.JPG",
    ),
    sopIga: wikimediaImage("Sop Iga.jpg"),
    sotoAyam: wikimediaImage("Soto ayam.JPG"),
    ayamLadoHijau: wikimediaImage("Ayam lado hijau.jpg"),
    fuyunghai: wikimediaImage("Nasi Fuyong Hai.jpg"),
    chickenMash: wikimediaImage(
      "Chicken and asparagus and mashed potatoes served on a plate at a restaurant in Maryland.JPG",
    ),
    chickenMashSpicy: wikimediaImage(
      "Pan Roasted Chicken Breasts, Garlic Mashed Potatoes, Fiddlehead Ferns and Sauce Supreme.jpg",
    ),
    friedRiceTeri: wikimediaImage("Nasi Goreng Ikan Asin.jpg"),
    friedRiceGreen: wikimediaImage("Nasi Goreng Kampung.jpg"),
    friedRiceKebuli: wikimediaImage("Nasi goreng, Gili Trawangan (island), Indonesia.jpg"),
    friedRiceSeafood: wikimediaImage("Nasi Goreng Ikan Asin.jpg"),
    friedRiceCurry: wikimediaImage("Nasi Goreng Telur Balado.jpg"),
    kwetiaw: wikimediaImage("Kwetiau Goreng Kepiting.jpg"),
    bihun: wikimediaImage("Mie goreng.jpg"),
    chickenPopcorn: wikimediaImage("Chicken Popcorn.jpg"),
    potatoBall: wikimediaImage("Fried Sweet Potato Balls, Mar 2026.jpg"),
    cheeseRoll: wikimediaImage("Cheese rolls, Otago, New Zealand.jpg"),
    dorayaki: wikimediaImage("Dorayaki 001 (2).jpg"),
    lumpia: wikimediaImage("Lumpia Goreng Bali.jpg"),
    bakwan: wikimediaImage("Bakwan Sayur.jpg"),
    sausage: wikimediaImage("Chicken sausage, sauerkraut, and fried potatoes - Massachusetts.jpg"),
    blueMocktail: wikimediaImage("BlueLagoon copier.jpg"),
    greenAppleMocktail: wikimediaImage("Cucumber celery apple juice.jpg"),
    strawberryMocktail: wikimediaImage("Fruit mocktail.jpg"),
    mojito: wikimediaImage(
      'Mocktails ("Virgin mojito" and "Fresh") - Le Moulin de la Galette, Bayeux 2025-03-25.jpg',
    ),
    lemonTea: wikimediaImage("Iced Lemon Tea - MOGUMOGU 2024-08-16.jpg"),
    lycheeTea: wikimediaImage("Iced lychee tea and Es teh manis - Bali 2025-09-25.jpg"),
    peachTea: wikimediaImage("Peach iced tea with orange slices.jpg"),
    milkTea: wikimediaImage("Pearl Milk Tea in Chun Shui Tang.jpg"),
    chocolateMilk: wikimediaImage("Chocolate Milkshake (51513436940).jpg"),
    strawberryYogurt: wikimediaImage("Frozen yogurt (1).jpg"),
    caramelMacchiato: wikimediaImage("Caramel Latte Macchiato.jpg"),
  };

  const resolveMenuImage = (
    categoryKey: MenuCategoryKey,
    name: string,
    fallbackImageUrl: string,
  ) => {
    const lowerName = name.toLowerCase();

    if (categoryKey === "mainCourse") {
      if (lowerName.includes("dendeng")) return menuImage.dendeng;
      if (lowerName.includes("geprek")) return menuImage.ayamGeprek;
      if (lowerName.includes("rica")) return menuImage.ayamRica;
      if (lowerName.includes("lalap")) return menuImage.ayamLalap;
      if (lowerName.includes("bumbu")) return menuImage.ayamBumbu;
      if (lowerName.includes("krispi")) return menuImage.ayamKrispiLadaHitam;
      if (lowerName.includes("saus singgah")) return menuImage.ayamSausSinggah;
      if (lowerName.includes("saus pedas")) return menuImage.ayamSausPedas;
      if (lowerName.includes("saus kecap")) return menuImage.ayamSausKecap;
      if (lowerName.includes("bistik udang")) return menuImage.bistikUdang;
      if (lowerName.includes("katsu") && lowerName.includes("kentang")) {
        return menuImage.chickenKatsuKentang;
      }
      if (lowerName.includes("katsu")) return menuImage.chickenKatsuNasi;
      if (lowerName.includes("bistik ayam")) return menuImage.bistikAyam;
      if (lowerName.includes("sop iga")) return menuImage.sopIga;
      if (lowerName.includes("soto ayam")) return menuImage.sotoAyam;
      if (lowerName.includes("lado hijau")) return menuImage.ayamLadoHijau;
      if (lowerName.includes("fuyunghai")) return menuImage.fuyunghai;
      if (lowerName.includes("chicken mash") && lowerName.includes("spicy")) {
        return menuImage.chickenMashSpicy;
      }
      if (lowerName.includes("chicken mash")) return menuImage.chickenMash;
      return fallbackImageUrl;
    }

    if (categoryKey === "friedRice") {
      if (lowerName.includes("teri")) return menuImage.friedRiceTeri;
      if (lowerName.includes("seafood")) return menuImage.friedRiceSeafood;
      if (lowerName.includes("hijau")) return menuImage.friedRiceGreen;
      if (lowerName.includes("kebuli")) return menuImage.friedRiceKebuli;
      if (lowerName.includes("kari")) return menuImage.friedRiceCurry;
      return menuImage.friedRice;
    }

    if (categoryKey === "noodle") {
      if (lowerName.includes("kwetiaw")) return menuImage.kwetiaw;
      if (lowerName.includes("bihun")) return menuImage.bihun;
      if (lowerName.includes("kuah")) return menuImage.noodleSoup;
      return menuImage.noodles;
    }

    if (categoryKey === "snack") {
      if (lowerName.includes("pop corn") || lowerName.includes("nugget")) {
        return menuImage.chickenPopcorn;
      }
      if (lowerName.includes("potato")) return menuImage.potatoBall;
      if (lowerName.includes("cheese")) return menuImage.cheeseRoll;
      if (lowerName.includes("dorayaki")) return menuImage.dorayaki;
      if (lowerName.includes("kentang")) return menuImage.fries;
      if (lowerName.includes("lumpia")) return menuImage.lumpia;
      if (lowerName.includes("bala")) return menuImage.bakwan;
      if (lowerName.includes("sosis")) return menuImage.sausage;
      if (lowerName.includes("roti")) return menuImage.toast;
      if (lowerName.includes("bucket")) return menuImage.snack;
      return fallbackImageUrl;
    }

    if (categoryKey === "mocktail") {
      if (lowerName.includes("blue")) return menuImage.blueMocktail;
      if (lowerName.includes("green apple")) return menuImage.greenAppleMocktail;
      if (lowerName.includes("mojito")) return menuImage.mojito;
      if (lowerName.includes("strawberry")) return menuImage.strawberryMocktail;
      return menuImage.mocktail;
    }

    if (categoryKey === "tea") {
      if (lowerName.includes("lychee")) return menuImage.lycheeTea;
      if (lowerName.includes("peach")) return menuImage.peachTea;
      if (lowerName.includes("milk")) return menuImage.milkTea;
      return menuImage.lemonTea;
    }

    if (categoryKey === "milkBased") {
      if (lowerName.includes("matcha")) return menuImage.matcha;
      if (lowerName.includes("strawberry") || lowerName.includes("blueberry")) {
        return menuImage.strawberryYogurt;
      }
      if (lowerName.includes("chocolate")) return menuImage.chocolateMilk;
      return menuImage.milk;
    }

    if (categoryKey === "coffee") {
      if (
        lowerName.includes("black") ||
        lowerName.includes("long black") ||
        lowerName.includes("v60")
      ) {
        return menuImage.blackCoffee;
      }
      if (lowerName.includes("caramel")) return menuImage.caramelMacchiato;
      if (lowerName.includes("ice") || lowerName.includes("japanese")) return menuImage.icedCoffee;
      return menuImage.latte;
    }

    if (categoryKey === "kopiSusu") return menuImage.kopiSusu;

    return fallbackImageUrl;
  };

  const menuCategoryRecords = await Promise.all(
    menuCategories.map((category, i) =>
      prisma.menuCategory.create({
        data: {
          name: category.name,
          slug: category.slug,
          displayOrder: i,
        },
      }),
    ),
  );
  const categoryByKey = {} as Record<MenuCategoryKey, { id: string }>;
  menuCategoryRecords.forEach((category, index) => {
    categoryByKey[menuCategories[index].key] = category;
  });

  const menuItems: MenuSeedItem[] = [
    {
      categoryKey: "mainCourse",
      name: "Nasi Dendeng Lado Merah / Hijau",
      description:
        "Nasi putih dengan dendeng sapi berbumbu lado merah atau hijau, dilengkapi sayuran segar dan sambal.",
      price: 43000,
      imageUrl: menuImage.beefRice,
      isBestSeller: true,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Geprek",
      description:
        "Nasi putih dengan ayam geprek renyah, sambal pedas, lalapan segar, mentimun, dan tomat.",
      price: 39000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Rica-Rica",
      description:
        "Nasi putih dengan ayam rica-rica pedas gurih, disajikan bersama lalapan, mentimun, dan tomat.",
      price: 40000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Lalap",
      description: "Nasi putih dengan ayam goreng, lalapan segar, mentimun, tomat, dan sambal.",
      price: 39000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Bumbu",
      description:
        "Nasi putih dengan ayam berbumbu rempah gurih, lalapan segar, mentimun, dan tomat.",
      price: 40000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Krispi Lada Hitam",
      description:
        "Nasi putih dengan ayam krispi saus lada hitam, dilengkapi lalapan segar dan tomat.",
      price: 40000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Saus Singgah",
      description:
        "Nasi putih dengan ayam saus khas Singgah yang gurih, disajikan dengan lalapan segar.",
      price: 40000,
      imageUrl: menuImage.ricePlate,
      isBestSeller: true,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Saus Pedas",
      description: "Nasi putih dengan ayam saus pedas, lalapan, mentimun, dan tomat segar.",
      price: 41000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Saus Kecap",
      description: "Nasi putih dengan ayam saus kecap manis gurih, lalapan, mentimun, dan tomat.",
      price: 36000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Bistik Udang Nasi / Kentang",
      description:
        "Bistik udang dengan saus gurih manis, disajikan bersama pilihan nasi atau kentang dan salad segar.",
      price: 47000,
      imageUrl: menuImage.katsu,
    },
    {
      categoryKey: "mainCourse",
      name: "Chicken Katsu Nasi",
      description: "Chicken katsu renyah dengan nasi putih, lalapan segar, dan saus gurih.",
      price: 43000,
      imageUrl: menuImage.katsu,
      isBestSeller: true,
    },
    {
      categoryKey: "mainCourse",
      name: "Chicken Katsu Kentang",
      description: "Chicken katsu renyah dengan kentang goreng, salad segar, dan saus gurih.",
      price: 43000,
      imageUrl: menuImage.katsu,
    },
    {
      categoryKey: "mainCourse",
      name: "Bistik Ayam Nasi / Kentang",
      description:
        "Bistik ayam dengan saus gurih manis, disajikan bersama pilihan nasi atau kentang dan salad segar.",
      price: 39000,
      imageUrl: menuImage.katsu,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Sop Iga",
      description:
        "Nasi putih dengan sop iga berkuah hangat, sambal, dan perasan jeruk untuk rasa segar.",
      price: 65000,
      imageUrl: menuImage.soup,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Soto Ayam Singgah",
      description: "Soto ayam Singgah dengan bihun, ayam suwir, telur, sayuran, dan nasi putih.",
      price: 23000,
      imageUrl: menuImage.soup,
    },
    {
      categoryKey: "mainCourse",
      name: "Nasi Ayam Lado Hijau",
      description: "Nasi putih dengan ayam dan sambal lado hijau, bawang, rempah, dan lalapan.",
      price: 35000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Fuyunghai",
      description:
        "Telur dadar tebal berisi sayuran dan ayam atau udang, disajikan dengan saus asam manis.",
      price: 38000,
      imageUrl: menuImage.ricePlate,
    },
    {
      categoryKey: "mainCourse",
      name: "Chicken Mash Potatoes",
      description: "Ayam lembut dengan mashed potato creamy, bumbu sederhana, dan saus gurih.",
      price: 43000,
      imageUrl: menuImage.chickenCream,
    },
    {
      categoryKey: "mainCourse",
      name: "Chicken Mash Potatoes Spicy",
      description: "Ayam dan mashed potato creamy dengan sentuhan cabai dan saus pedas gurih.",
      price: 43000,
      imageUrl: menuImage.chickenCream,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Macau",
      description:
        "Nasi goreng dengan bawang, telur, sayuran, bumbu gurih, dan pilihan ayam atau seafood.",
      price: 32000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Kari Sapi",
      description:
        "Nasi goreng bumbu kari aromatik dengan irisan sapi, bawang, telur, dan sayuran.",
      price: 38000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Teri",
      description: "Nasi goreng dengan teri renyah, bawang, cabai, telur, dan bumbu gurih.",
      price: 33000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Lada Hitam Ayam",
      description: "Nasi goreng saus lada hitam dengan ayam, bawang, telur, dan sayuran.",
      price: 35000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Lada Hitam Sapi",
      description: "Nasi goreng saus lada hitam dengan sapi, bawang, telur, dan sayuran.",
      price: 38000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Oriental Ayam",
      description: "Nasi goreng oriental dengan ayam, telur, sayuran, kecap gurih, dan bumbu Asia.",
      price: 30000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Oriental Sapi",
      description: "Nasi goreng oriental dengan sapi, telur, sayuran, kecap gurih, dan bumbu Asia.",
      price: 35000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Oriental Seafood",
      description:
        "Nasi goreng oriental dengan seafood, telur, sayuran, kecap gurih, dan bumbu Asia.",
      price: 40000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Special Singgah",
      description:
        "Nasi goreng spesial dengan telur, sayuran, pilihan protein, dan bumbu khas Singgah.",
      price: 39000,
      imageUrl: menuImage.friedRice,
      isBestSeller: true,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Hijau",
      description: "Nasi goreng hijau dengan bumbu cabai hijau, bawang, telur, dan sayuran.",
      price: 30000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Kebuli",
      description:
        "Nasi goreng rempah ala kebuli dengan aroma Timur Tengah, daging, dan bumbu gurih.",
      price: 32000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "friedRice",
      name: "Nasi Goreng Kari Ayam",
      description: "Nasi goreng bumbu kari aromatik dengan ayam, bawang, telur, dan sayuran.",
      price: 30000,
      imageUrl: menuImage.friedRice,
    },
    {
      categoryKey: "noodle",
      name: "Mie Goreng Kari Ayam",
      description: "Mie goreng bumbu kari dengan ayam, bawang, sayuran, dan bumbu gurih.",
      price: 30000,
      imageUrl: menuImage.noodles,
    },
    {
      categoryKey: "noodle",
      name: "Mie Goreng Kari Sapi",
      description: "Mie goreng bumbu kari dengan sapi, bawang, sayuran, dan bumbu gurih.",
      price: 35000,
      imageUrl: menuImage.noodles,
    },
    {
      categoryKey: "noodle",
      name: "Mie Goreng Special Singgah",
      description: "Mie goreng spesial dengan telur, sayuran, pilihan protein, dan bumbu Singgah.",
      price: 38000,
      imageUrl: menuImage.noodles,
      isBestSeller: true,
    },
    {
      categoryKey: "noodle",
      name: "Kwetiaw Goreng Special",
      description: "Kwetiaw goreng dengan daging, telur, sayuran segar, bawang, dan bumbu gurih.",
      price: 38000,
      imageUrl: menuImage.noodles,
    },
    {
      categoryKey: "noodle",
      name: "Bihun Goreng Ayam",
      description: "Bihun goreng dengan ayam, telur, sayuran, bawang, dan bumbu gurih ringan.",
      price: 29000,
      imageUrl: menuImage.noodles,
    },
    {
      categoryKey: "noodle",
      name: "Bihun Goreng Sapi",
      description: "Bihun goreng dengan sapi, telur, sayuran, bawang, dan bumbu gurih.",
      price: 34000,
      imageUrl: menuImage.noodles,
    },
    {
      categoryKey: "noodle",
      name: "Mie Kuah Kari Ayam",
      description: "Mie kuah kari hangat dengan ayam, telur, sayuran, bawang, dan rempah kari.",
      price: 30000,
      imageUrl: menuImage.noodleSoup,
    },
    {
      categoryKey: "noodle",
      name: "Mie Kuah Kari Sapi",
      description: "Mie kuah kari hangat dengan sapi, telur, sayuran, bawang, dan rempah kari.",
      price: 35000,
      imageUrl: menuImage.noodleSoup,
    },
    {
      categoryKey: "noodle",
      name: "Indomie Kuah Bowl",
      description: "Indomie kuah hangat dengan telur dan bumbu gurih sederhana.",
      price: 18000,
      imageUrl: menuImage.noodleSoup,
    },
    {
      categoryKey: "noodle",
      name: "Indomie Goreng Bowl",
      description: "Indomie goreng dengan bumbu khas dan telur untuk rasa gurih familiar.",
      price: 18000,
      imageUrl: menuImage.noodles,
    },
    {
      categoryKey: "snack",
      name: "Chicken Pop Corn",
      description: "Potongan ayam goreng renyah ukuran sekali gigit, cocok untuk camilan sharing.",
      price: 30000,
      imageUrl: menuImage.friedChicken,
      isBestSeller: true,
    },
    {
      categoryKey: "snack",
      name: "Potato Ball",
      description: "Bola kentang renyah dengan bagian dalam yang lembut dan gurih.",
      price: 28000,
      imageUrl: menuImage.snack,
    },
    {
      categoryKey: "snack",
      name: "Cheese Roll",
      description: "Roll keju renyah dengan topping keju parut dan meses cokelat.",
      price: 25000,
      imageUrl: menuImage.snack,
    },
    {
      categoryKey: "snack",
      name: "Dorayaki",
      description: "Pancake lembut ala Jepang dengan isian manis creamy.",
      price: 24000,
      imageUrl: menuImage.snack,
    },
    {
      categoryKey: "snack",
      name: "Nugget",
      description: "Nugget ayam goreng renyah, ringan untuk teman ngobrol.",
      price: 27000,
      imageUrl: menuImage.friedChicken,
    },
    {
      categoryKey: "snack",
      name: "Kentang",
      description: "Kentang goreng renyah dengan bumbu ringan.",
      price: 24000,
      imageUrl: menuImage.fries,
    },
    {
      categoryKey: "snack",
      name: "Lumpia Singgah",
      description: "Lumpia goreng renyah dengan isian sayur berbumbu gurih.",
      price: 18000,
      imageUrl: menuImage.snack,
    },
    {
      categoryKey: "snack",
      name: "Bala-Bala",
      description: "Gorengan sayur renyah dengan adonan gurih sederhana.",
      price: 21000,
      imageUrl: menuImage.snack,
    },
    {
      categoryKey: "snack",
      name: "Bucket Singgah",
      description: "Campuran camilan goreng renyah untuk dinikmati bersama.",
      price: 30000,
      imageUrl: menuImage.snack,
      isBestSeller: true,
    },
    {
      categoryKey: "snack",
      name: "Sosis",
      description: "Sosis gurih yang digoreng atau dipanggang sampai juicy.",
      price: 24000,
      imageUrl: menuImage.snack,
    },
    {
      categoryKey: "snack",
      name: "Roti Bakar Singgah",
      description: "Roti bakar hangat dengan isian butter dan topping manis atau gurih.",
      price: 18000,
      imageUrl: menuImage.toast,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Singgah",
      description: "Kopi susu khas Singgah dengan rasa creamy dan manis seimbang.",
      price: 23000,
      imageUrl: menuImage.kopiSusu,
      isBestSeller: true,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Singgah Strong",
      description: "Kopi susu Singgah dengan karakter kopi yang lebih tebal.",
      price: 25000,
      imageUrl: menuImage.kopiSusu,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Double Shot",
      description: "Kopi susu dengan double shot espresso untuk rasa kopi lebih kuat.",
      price: 30000,
      imageUrl: menuImage.kopiSusu,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Hazelnut",
      description: "Kopi susu creamy dengan aroma hazelnut yang lembut.",
      price: 28000,
      imageUrl: menuImage.kopiSusu,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Caramel",
      description: "Kopi susu dengan sentuhan karamel manis dan creamy.",
      price: 28000,
      imageUrl: menuImage.kopiSusu,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Vanila",
      description: "Kopi susu dengan aroma vanila lembut.",
      price: 28000,
      imageUrl: menuImage.kopiSusu,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Krim Strong",
      description: "Kopi susu krim dengan rasa kopi lebih kuat dan tekstur creamy.",
      price: 30000,
      imageUrl: menuImage.kopiSusu,
    },
    {
      categoryKey: "kopiSusu",
      name: "Kopi Susu Krim Light",
      description: "Kopi susu krim yang lebih ringan, tetap creamy dan segar.",
      price: 30000,
      imageUrl: menuImage.kopiSusu,
    },
    {
      categoryKey: "mocktail",
      name: "Blue Margarita",
      description: "Mocktail biru segar dengan rasa citrus manis asam.",
      price: 30000,
      imageUrl: menuImage.mocktail,
    },
    {
      categoryKey: "mocktail",
      name: "Green Apple Pine",
      description: "Mocktail apel hijau dan nanas dengan rasa segar tropis.",
      price: 30000,
      imageUrl: menuImage.mocktail,
    },
    {
      categoryKey: "mocktail",
      name: "Virgin Mojito",
      description: "Mocktail mint dan lime yang ringan, dingin, dan menyegarkan.",
      price: 30000,
      imageUrl: menuImage.mocktail,
    },
    {
      categoryKey: "mocktail",
      name: "Strawberry Punch",
      description: "Mocktail stroberi manis segar dengan karakter buah yang kuat.",
      price: 32000,
      imageUrl: menuImage.mocktail,
    },
    {
      categoryKey: "tea",
      name: "Lemon Tea Hot",
      description: "Teh lemon hangat dengan rasa manis asam yang ringan.",
      price: 18000,
      imageUrl: menuImage.tea,
    },
    {
      categoryKey: "tea",
      name: "Lemon Tea Ice",
      description: "Es teh lemon segar dengan rasa manis asam yang ringan.",
      price: 18000,
      imageUrl: menuImage.tea,
    },
    {
      categoryKey: "tea",
      name: "Lychee Tea",
      description: "Es teh leci dengan aroma buah yang segar.",
      price: 20000,
      imageUrl: menuImage.tea,
    },
    {
      categoryKey: "tea",
      name: "Peach Tea Hot",
      description: "Teh peach hangat dengan aroma buah yang lembut.",
      price: 18000,
      imageUrl: menuImage.tea,
    },
    {
      categoryKey: "tea",
      name: "Peach Tea Ice",
      description: "Es teh peach segar dengan aroma buah yang lembut.",
      price: 18000,
      imageUrl: menuImage.tea,
    },
    {
      categoryKey: "tea",
      name: "Milk Cha",
      description: "Teh susu dingin yang creamy dan manis lembut.",
      price: 28000,
      imageUrl: menuImage.tea,
    },
    {
      categoryKey: "milkBased",
      name: "Chocolate",
      description: "Minuman cokelat creamy dengan rasa manis pekat.",
      price: 23000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "milkBased",
      name: "Matcha",
      description: "Matcha creamy dengan rasa earthy dan lembut.",
      price: 29000,
      imageUrl: menuImage.matcha,
      isBestSeller: true,
    },
    {
      categoryKey: "milkBased",
      name: "Taro",
      description: "Minuman taro creamy dengan rasa manis lembut.",
      price: 21000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "milkBased",
      name: "Vanilla",
      description: "Minuman vanilla creamy dengan aroma manis yang halus.",
      price: 21000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "milkBased",
      name: "Red Velvet",
      description: "Minuman red velvet creamy dengan rasa manis khas.",
      price: 24000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "milkBased",
      name: "Strawberry Yoghurt",
      description: "Minuman yoghurt stroberi yang creamy, manis, dan segar.",
      price: 32000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "milkBased",
      name: "Strawberry Short Cake",
      description: "Minuman creamy rasa strawberry shortcake dengan aroma dessert.",
      price: 32000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "milkBased",
      name: "Blueberry Yoghurt",
      description: "Minuman yoghurt blueberry yang creamy dan segar.",
      price: 28000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "milkBased",
      name: "Blueberry Short Cake",
      description: "Minuman creamy rasa blueberry shortcake yang manis dan lembut.",
      price: 30000,
      imageUrl: menuImage.milk,
    },
    {
      categoryKey: "coffee",
      name: "Guava Noir",
      description: "Kopi dingin dengan karakter buah guava yang segar.",
      price: 25000,
      imageUrl: menuImage.icedCoffee,
    },
    {
      categoryKey: "coffee",
      name: "Peamon Shoot",
      description: "Kopi dingin dengan rasa segar dan karakter manis buah.",
      price: 28000,
      imageUrl: menuImage.icedCoffee,
    },
    {
      categoryKey: "coffee",
      name: "Black Classic",
      description: "Kopi hitam klasik dengan rasa clean dan ringan.",
      price: 19000,
      imageUrl: menuImage.blackCoffee,
    },
    {
      categoryKey: "coffee",
      name: "White Classic Hot",
      description: "Kopi susu klasik versi panas dengan rasa lembut.",
      price: 26000,
      imageUrl: menuImage.latte,
    },
    {
      categoryKey: "coffee",
      name: "White Classic Ice",
      description: "Kopi susu klasik versi dingin dengan rasa lembut.",
      price: 20000,
      imageUrl: menuImage.icedCoffee,
    },
    {
      categoryKey: "coffee",
      name: "Cafe Latte Hot",
      description: "Espresso dan susu panas dengan rasa creamy seimbang.",
      price: 26000,
      imageUrl: menuImage.latte,
    },
    {
      categoryKey: "coffee",
      name: "Cafe Latte Ice",
      description: "Espresso dan susu dingin dengan rasa creamy seimbang.",
      price: 26000,
      imageUrl: menuImage.icedCoffee,
    },
    {
      categoryKey: "coffee",
      name: "Cappuccino Hot",
      description: "Espresso panas dengan steamed milk dan foam lembut.",
      price: 28000,
      imageUrl: menuImage.latte,
    },
    {
      categoryKey: "coffee",
      name: "Cappuccino Ice",
      description: "Cappuccino dingin dengan rasa kopi dan susu yang creamy.",
      price: 26000,
      imageUrl: menuImage.icedCoffee,
    },
    {
      categoryKey: "coffee",
      name: "Mocachino",
      description: "Kopi susu dengan cokelat, creamy, manis, dan lembut.",
      price: 28000,
      imageUrl: menuImage.latte,
    },
    {
      categoryKey: "coffee",
      name: "Long Black",
      description: "Kopi hitam dengan rasa tegas dan clean.",
      price: 18000,
      imageUrl: menuImage.blackCoffee,
    },
    {
      categoryKey: "coffee",
      name: "Caramel Macchiato",
      description: "Kopi susu dengan sentuhan karamel manis.",
      price: 28000,
      imageUrl: menuImage.latte,
    },
    {
      categoryKey: "coffee",
      name: "Butter Scotch Sea Salt Latte",
      description: "Latte creamy dengan butterscotch dan sentuhan sea salt.",
      price: 30000,
      imageUrl: menuImage.latte,
    },
    {
      categoryKey: "coffee",
      name: "Spanish Latte",
      description: "Latte manis creamy dengan gaya Spanish latte.",
      price: 25000,
      imageUrl: menuImage.latte,
    },
    {
      categoryKey: "coffee",
      name: "V60",
      description: "Manual brew V60 panas dengan karakter kopi yang clean.",
      price: 28000,
      imageUrl: menuImage.blackCoffee,
    },
    {
      categoryKey: "coffee",
      name: "Japanese",
      description: "Manual brew Japanese iced coffee yang ringan dan menyegarkan.",
      price: 29000,
      imageUrl: menuImage.icedCoffee,
    },
  ];

  const displayOrderByCategory: Partial<Record<MenuCategoryKey, number>> = {};
  await prisma.menuItem.createMany({
    data: menuItems.map(({ categoryKey, imageUrl, ...item }) => {
      const displayOrder = displayOrderByCategory[categoryKey] ?? 0;
      displayOrderByCategory[categoryKey] = displayOrder + 1;

      return {
        ...item,
        imageUrl: resolveMenuImage(categoryKey, item.name, imageUrl),
        categoryId: categoryByKey[categoryKey].id,
        displayOrder,
      };
    }),
  });
  await prisma.liveMusicSchedule.deleteMany();
  await prisma.liveMusicSchedule.createMany({
    data: [
      {
        performerName: "Malam Akustik",
        genre: "Acoustic Pop",
        scheduleType: "ROUTINE",
        weekday: 1,
        scheduleDate: null,
        startTime: "20:00",
        endTime: "23:00",
        status: "SCHEDULED",
        isFeatured: true,
        posterUrl: img("photo-1516280440614-37939bbacd81"),
      },
      {
        performerName: "Sudut Jazz",
        genre: "Jazz",
        scheduleType: "ROUTINE",
        weekday: 2,
        scheduleDate: null,
        startTime: "20:00",
        endTime: "23:00",
        status: "SCHEDULED",
        posterUrl: img("photo-1415201364774-f6f0bb35f28f"),
      },
      {
        performerName: "Neon Tuesday",
        genre: "Indie Electronic",
        scheduleType: "ROUTINE",
        weekday: 2,
        scheduleDate: null,
        startTime: "18:00",
        endTime: "20:00",
        status: "SCHEDULED",
        posterUrl: img("photo-1470229538611-16ba8c7ffbd7"),
      },
      {
        performerName: "Guest Star: Friday Special",
        genre: "Pop Rock",
        scheduleType: "SPECIAL",
        weekday: null,
        scheduleDate: new Date("2026-05-22"),
        startTime: "20:00",
        endTime: "22:30",
        status: "SCHEDULED",
        isFeatured: true,
        posterUrl: img("photo-1501386761578-eac5c94b800a"),
      },
      {
        performerName: "Community Collab Night",
        genre: "Acoustic Collaboration",
        scheduleType: "SPECIAL",
        weekday: null,
        scheduleDate: new Date("2026-05-25"),
        startTime: "20:30",
        endTime: "22:00",
        status: "SCHEDULED",
        posterUrl: img("photo-1511379938547-c1f69419868d"),
      },
      {
        performerName: "Thursday Soul Session",
        genre: "Soul & RnB",
        scheduleType: "ROUTINE",
        weekday: 4,
        scheduleDate: null,
        startTime: "19:30",
        endTime: "22:30",
        status: "SCHEDULED",
        posterUrl: img("photo-1465847899084-d164df4dedc6"),
      },
      {
        performerName: "Saturday Crowd Singalong",
        genre: "Pop Acoustic",
        scheduleType: "ROUTINE",
        weekday: 6,
        scheduleDate: null,
        startTime: "20:00",
        endTime: "23:30",
        status: "SCHEDULED",
        isFeatured: true,
        posterUrl: img("photo-1459749411175-04bf5292ceea"),
      },
      {
        performerName: "Indie Night Special Showcase",
        genre: "Indie Folk",
        scheduleType: "SPECIAL",
        weekday: null,
        scheduleDate: new Date("2026-06-12"),
        startTime: "20:00",
        endTime: "22:30",
        status: "SCHEDULED",
        posterUrl: img("photo-1514525253161-7a46d19cd819"),
      },
    ],
  });
  await prisma.event.deleteMany();
  await prisma.event.create({
    data: {
      title: "Obrolan Kopi Komunitas",
      slug: "obrolan-kopi-komunitas",
      description: "Diskusi santai komunitas ditemani kopi.",
      excerpt: "Diskusi santai komunitas ditemani kopi, networking, dan sesi sharing ringan.",
      body: "<h2>Ngobrol santai, ide serius</h2><p>Bergabung dengan komunitas Singgah untuk sesi diskusi ringan tentang kopi, kreativitas, dan kolaborasi lokal.</p><p>Akan ada sesi perkenalan komunitas, sharing, dan networking setelah acara.</p>",
      eventDate: new Date("2026-05-25"),
      startTime: "19:00",
      endTime: "21:00",
      location: "Area Utama",
      status: "UPCOMING",
      publicationStatus: "PUBLISHED",
      publishedAt: new Date("2026-05-18"),
      isFeatured: true,
      posterUrl: img("photo-1528605248644-14dd04022da1"),
      images: {
        create: [
          {
            imageUrl: img("photo-1528605248644-14dd04022da1"),
            altText: "Obrolan Kopi Komunitas",
            displayOrder: 0,
          },
          {
            imageUrl: img("photo-1515169067868-5387ec356754"),
            altText: "Suasana komunitas Singgah",
            displayOrder: 1,
          },
        ],
      },
    },
  });
  await prisma.event.createMany({
    data: [
      {
        title: "Latte Art Mini Class",
        slug: "latte-art-mini-class",
        description: "Belajar teknik dasar latte art bareng barista Singgah.",
        excerpt: "Workshop singkat untuk pemula yang ingin belajar latte art.",
        body: "<p>Belajar milk steaming, pouring basic, dan tips latihan di rumah.</p>",
        eventDate: new Date("2026-06-02"),
        startTime: "16:00",
        endTime: "18:00",
        location: "Bar Area",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-20"),
        posterUrl: img("photo-1453614512568-c4024d13c247"),
      },
      {
        title: "Open Mic Komunitas",
        slug: "open-mic-komunitas",
        description: "Panggung terbuka untuk puisi, musik, dan stand up.",
        excerpt: "Bawa karya kamu dan tampil di panggung Open Mic Singgah.",
        body: "<p>Terbuka untuk umum. Registrasi on-site mulai pukul 18.30.</p>",
        eventDate: new Date("2026-06-05"),
        startTime: "19:00",
        endTime: "22:00",
        location: "Area Utama",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-20"),
        posterUrl: img("photo-1516280030429-27679b3dc9cf"),
      },
      {
        title: "Board Game Night",
        slug: "board-game-night",
        description: "Malam santai main board game bareng komunitas.",
        excerpt: "Main board game favoritmu sambil ngopi di Singgah.",
        body: "<p>Tersedia beberapa game. Boleh bawa game sendiri.</p>",
        eventDate: new Date("2026-06-08"),
        startTime: "19:30",
        endTime: "22:30",
        location: "Ruang Privat",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-20"),
        posterUrl: img("photo-1511512578047-dfb367046420"),
      },
      {
        title: "Workshop Content Creator",
        slug: "workshop-content-creator",
        description: "Tips bikin konten food & beverage untuk social media.",
        excerpt: "Sesi praktik foto dan video pendek untuk UMKM dan kreator.",
        body: "<p>Materi: framing, lighting, scripting pendek, dan editing cepat.</p>",
        eventDate: new Date("2026-06-10"),
        startTime: "15:00",
        endTime: "18:00",
        location: "Area Work Space",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-20"),
        posterUrl: img("photo-1489515217757-5fd1be406fef"),
      },
      {
        title: "Acoustic Sunday Brunch",
        slug: "acoustic-sunday-brunch",
        description: "Brunch santai ditemani live acoustic session.",
        excerpt: "Nikmati menu brunch spesial dengan alunan musik ringan.",
        body: "<p>Promo bundling brunch tersedia selama acara berlangsung.</p>",
        eventDate: new Date("2026-06-14"),
        startTime: "11:00",
        endTime: "14:00",
        location: "Area Utama",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-21"),
        posterUrl: img("photo-1466978913421-dad2ebd01d17"),
      },
      {
        title: "Coffee Cupping Session",
        slug: "coffee-cupping-session",
        description: "Eksplor profil rasa biji kopi nusantara.",
        excerpt: "Belajar menilai aroma, acidity, body, dan aftertaste.",
        body: "<p>Dipandu langsung oleh tim barista Singgah.</p>",
        eventDate: new Date("2026-06-17"),
        startTime: "16:30",
        endTime: "18:30",
        location: "Bar Area",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-22"),
        posterUrl: img("photo-1494314671902-399b18174975"),
      },
      {
        title: "Creative Writing Circle",
        slug: "creative-writing-circle",
        description: "Kelas santai menulis cerita pendek dan puisi.",
        excerpt: "Diskusi karya, prompt writing, dan sesi sharing mingguan.",
        body: "<p>Cocok untuk pemula maupun penulis berpengalaman.</p>",
        eventDate: new Date("2026-06-20"),
        startTime: "18:30",
        endTime: "20:30",
        location: "Area Work Space",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-22"),
        posterUrl: img("photo-1455390582262-044cdead277a"),
      },
      {
        title: "Mini Market Local Brand",
        slug: "mini-market-local-brand",
        description: "Pop-up market produk lokal kurasi komunitas.",
        excerpt: "Temukan produk kreatif lokal sambil menikmati kopi.",
        body: "<p>Tersedia booth fashion, craft, dan produk artisan.</p>",
        eventDate: new Date("2026-06-22"),
        startTime: "10:00",
        endTime: "21:00",
        location: "Area Utama",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-23"),
        posterUrl: img("photo-1521334884684-d80222895322"),
      },
      {
        title: "Startup Networking Night",
        slug: "startup-networking-night",
        description: "Meetup founder, builder, dan talenta digital lokal.",
        excerpt: "Sesi networking dan lightning talk seputar startup.",
        body: "<p>Datang lebih awal untuk sesi speed networking.</p>",
        eventDate: new Date("2026-06-25"),
        startTime: "19:00",
        endTime: "22:00",
        location: "Ruang Privat",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-24"),
        posterUrl: img("photo-1521737604893-d14cc237f11d"),
      },
      {
        title: "Community Movie Night",
        slug: "community-movie-night",
        description: "Nonton bareng film pilihan komunitas.",
        excerpt: "Bawa temanmu dan nikmati suasana movie night di Singgah.",
        body: "<p>Tempat terbatas, datang lebih awal untuk seat terbaik.</p>",
        eventDate: new Date("2026-06-28"),
        startTime: "19:30",
        endTime: "22:30",
        location: "Area Utama",
        status: "UPCOMING",
        publicationStatus: "PUBLISHED",
        publishedAt: new Date("2026-05-24"),
        posterUrl: img("photo-1489599849927-2ee91cede3ba"),
      },
    ],
  });
  await prisma.room.deleteMany();
  await prisma.room.createMany({
    data: [
      {
        name: "Area Work Space",
        slug: "area-work-space",
        description: "Area nyaman untuk kerja dan diskusi kecil.",
        capacity: 20,
        facilities: "WiFi, stop kontak, area indoor",
        minimumOrder: 0,
        imageUrl: img("photo-1497366754035-f200968a6e72"),
      },
      {
        name: "Ruang Privat",
        slug: "ruang-privat",
        description: "Ruang privat untuk meeting, komunitas, dan acara kecil.",
        capacity: 12,
        facilities: "AC, WiFi, layar/proyektor sesuai permintaan",
        minimumOrder: 250000,
        imageUrl: img("photo-1517502884422-41eaead166d4"),
      },
    ],
  });
  await prisma.socialLink.deleteMany();
  await prisma.socialLink.createMany({
    data: [
      {
        platform: "Instagram",
        username: "@singgahcoffeeandeatery_",
        url: "https://www.instagram.com/singgahcoffeeandeatery_/",
        displayOrder: 1,
      },
      {
        platform: "TikTok",
        username: "Singgah Coffee",
        url: "https://www.tiktok.com/",
        displayOrder: 2,
      },
      {
        platform: "YouTube",
        username: "Singgah Coffee",
        url: "https://www.youtube.com/",
        displayOrder: 3,
      },
    ],
  });
  await prisma.galleryItem.deleteMany();
  await prisma.galleryItem.createMany({
    data: [
      { title: "Bar Kopi", category: "Interior", imageUrl: img("photo-1554118811-1e0d58224f24") },
      { title: "Live Music", category: "Music", imageUrl: img("photo-1506157786151-b8491531f063") },
      { title: "Momen Makan", category: "Makanan", imageUrl: img("photo-1555396273-367ea4eb4db5") },
    ],
  });
  await prisma.faq.deleteMany();
  await prisma.faq.createMany({
    data: [
      {
        question: "Bisa reservasi tempat?",
        answer: "Bisa. Isi form reservation lalu lanjutkan konfirmasi melalui WhatsApp.",
        displayOrder: 1,
      },
      {
        question: "Ada live music setiap malam?",
        answer: "Jadwal live music dapat berubah. Cek halaman Live Music untuk jadwal terbaru.",
        displayOrder: 2,
      },
    ],
  });
  await prisma.promo.deleteMany();
  await prisma.promo.create({
    data: {
      title: "Paket Kopi Weekday",
      description: "Bundling kopi spesial untuk hari kerja produktif.",
      isActive: true,
      imageUrl: img("photo-1514432324607-a09d9b4aefdd"),
    },
  });
  await prisma.mapEmbed.deleteMany();
  await prisma.mapEmbed.create({
    data: {
      title: "Jelajahi Singgah Coffee",
      description:
        "Lihat lokasi Singgah Coffee di Google Maps dan buka rute langsung dari perangkat Anda.",
      embedUrl: googleMapsEmbedUrl,
      thumbnailUrl: img("photo-1559925393-8be0ec4767c8"),
    },
  });
}
main().finally(async () => prisma.$disconnect());
