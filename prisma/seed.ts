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
const address = "Jl. Belanti Barat No.16, Lolong Belanti, Padang";
const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
const googleMapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;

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
  const cats = await Promise.all(
    ["Kopi", "Non-Kopi", "Makanan Berat", "Camilan", "Dessert"].map((name, i) =>
      prisma.menuCategory.create({
        data: { name, slug: name.toLowerCase().replaceAll(" ", "-"), displayOrder: i },
      }),
    ),
  );
  await prisma.menuItem.createMany({
    data: [
      {
        categoryId: cats[0].id,
        name: "Singgah Latte",
        description: "Espresso lembut dengan susu creamy.",
        price: 28000,
        discountPercent: 15,
        imageUrl: img("photo-1509042239860-f550ce710b93"),
        isBestSeller: true,
        isPromo: true,
      },
      {
        categoryId: cats[0].id,
        name: "Manual Brew",
        description: "Biji kopi pilihan yang diseduh segar.",
        price: 32000,
        imageUrl: img("photo-1442512595331-e89e73853f31"),
      },
      {
        categoryId: cats[1].id,
        name: "Chocolate Signature",
        description: "Cokelat pekat untuk penikmat non-kopi.",
        price: 30000,
        imageUrl: img("photo-1542990253-0d0f5be5f0ed"),
      },
      {
        categoryId: cats[2].id,
        name: "Nasi Ayam Sambal Matah",
        description: "Rice bowl nyaman dengan sambal matah segar.",
        price: 42000,
        imageUrl: img("photo-1603133872878-684f208fb84b"),
        isBestSeller: true,
      },
      {
        categoryId: cats[3].id,
        name: "Singgah Platter",
        description: "Camilan sharing untuk ramai-ramai.",
        price: 45000,
        discountPercent: 10,
        imageUrl: img("photo-1541592106381-b31e9677c0e5"),
        isPromo: true,
      },
    ],
  });
  await prisma.liveMusicSchedule.deleteMany();
  await prisma.liveMusicSchedule.createMany({
    data: [
      {
        performerName: "Malam Akustik",
        genre: "Acoustic Pop",
        scheduleDate: new Date("2026-05-18"),
        startTime: "20:00",
        endTime: "23:00",
        status: "SCHEDULED",
        isFeatured: true,
        posterUrl: img("photo-1516280440614-37939bbacd81"),
      },
      {
        performerName: "Sudut Jazz",
        genre: "Jazz",
        scheduleDate: new Date("2026-05-19"),
        startTime: "20:00",
        endTime: "23:00",
        status: "SCHEDULED",
        posterUrl: img("photo-1415201364774-f6f0bb35f28f"),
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
  await prisma.room.deleteMany();
  await prisma.room.createMany({
    data: [
      {
        name: "Area Work Space",
        description: "Area nyaman untuk kerja dan diskusi kecil.",
        capacity: 20,
        facilities: "WiFi, stop kontak, area indoor",
        minimumOrder: 0,
        imageUrl: img("photo-1497366754035-f200968a6e72"),
      },
      {
        name: "Ruang Privat",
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
