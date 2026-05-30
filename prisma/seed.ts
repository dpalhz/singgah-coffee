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
    key: "reserveCta",
    label: "Reservasi CTA",
    description: "Ajakan reservasi dan tombol kontak/lokasi di akhir landing page.",
    displayOrder: 7,
    templateKey: "default",
    isEnabled: true,
  },
];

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
  await prisma.landingWidget.deleteMany();
  await prisma.landingWidget.createMany({ data: landingWidgets });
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
      {
        categoryId: cats[0].id,
        name: "Kopi Gula Aren",
        description: "Espresso, susu, dan gula aren khas Singgah.",
        price: 30000,
        imageUrl: img("photo-1498804103079-a6351b050096"),
      },
      {
        categoryId: cats[0].id,
        name: "Americano",
        description: "Espresso dengan air panas, clean dan bold.",
        price: 25000,
        imageUrl: img("photo-1459755486867-b55449bb39ff"),
      },
      {
        categoryId: cats[0].id,
        name: "Cappuccino",
        description: "Perpaduan espresso, steamed milk, dan foam.",
        price: 29000,
        imageUrl: img("photo-1461023058943-07fcbe16d735"),
      },
      {
        categoryId: cats[0].id,
        name: "Espresso Double",
        description: "Shot espresso ganda untuk energi ekstra.",
        price: 22000,
        imageUrl: img("photo-1510591509098-f4fdc6d0ff04"),
      },
      {
        categoryId: cats[1].id,
        name: "Matcha Latte",
        description: "Matcha creamy dengan rasa lembut.",
        price: 32000,
        imageUrl: img("photo-1536256263959-770b48d82b0a"),
      },
      {
        categoryId: cats[1].id,
        name: "Red Velvet",
        description: "Minuman red velvet manis creamy.",
        price: 32000,
        imageUrl: img("photo-1544145945-f90425340c7e"),
      },
      {
        categoryId: cats[1].id,
        name: "Lychee Tea",
        description: "Teh dingin segar dengan aroma leci.",
        price: 27000,
        imageUrl: img("photo-1513558161293-cdaf765ed2fd"),
      },
      {
        categoryId: cats[1].id,
        name: "Lemon Tea",
        description: "Teh lemon segar untuk menemani siang.",
        price: 25000,
        imageUrl: img("photo-1556679343-c7306c1976bc"),
      },
      {
        categoryId: cats[2].id,
        name: "Nasi Goreng Kampung",
        description: "Nasi goreng gurih dengan topping ayam suwir.",
        price: 40000,
        imageUrl: img("photo-1569058242253-92a9c755a0ec"),
      },
      {
        categoryId: cats[2].id,
        name: "Mie Goreng Jawa",
        description: "Mie goreng manis gurih dengan telur.",
        price: 38000,
        imageUrl: img("photo-1612929633738-8fe44f7ec841"),
      },
      {
        categoryId: cats[2].id,
        name: "Chicken Katsu Rice",
        description: "Ayam katsu crispy dengan saus spesial.",
        price: 46000,
        imageUrl: img("photo-1598515214211-89d3c73ae83b"),
      },
      {
        categoryId: cats[2].id,
        name: "Dori Sambal Kecombrang",
        description: "Fillet dori crispy dengan sambal kecombrang.",
        price: 48000,
        discountPercent: 8,
        imageUrl: img("photo-1551504734-5ee1c4a1479b"),
        isPromo: true,
      },
      {
        categoryId: cats[3].id,
        name: "French Fries",
        description: "Kentang goreng renyah dengan bumbu ringan.",
        price: 26000,
        imageUrl: img("photo-1518013431117-eb1465fa5752"),
      },
      {
        categoryId: cats[3].id,
        name: "Onion Rings",
        description: "Cincin bawang crispy dengan mayo pedas.",
        price: 28000,
        imageUrl: img("photo-1608039755401-742074f0548d"),
      },
      {
        categoryId: cats[3].id,
        name: "Chicken Popcorn",
        description: "Potongan ayam crispy cocok untuk sharing.",
        price: 32000,
        imageUrl: img("photo-1562967916-eb82221dfb92"),
      },
      {
        categoryId: cats[3].id,
        name: "Tahu Cabe Garam",
        description: "Tahu crispy dengan taburan cabe garam.",
        price: 24000,
        imageUrl: img("photo-1541592106381-b31e9677c0e5"),
      },
      {
        categoryId: cats[4].id,
        name: "Brownies Hangat",
        description: "Brownies cokelat hangat dengan saus vanilla.",
        price: 30000,
        imageUrl: img("photo-1606313564200-e75d5e30476c"),
      },
      {
        categoryId: cats[4].id,
        name: "Cheesecake Slice",
        description: "Cheesecake lembut dengan crumble buttery.",
        price: 34000,
        imageUrl: img("photo-1533134242443-d4fd215305ad"),
      },
      {
        categoryId: cats[4].id,
        name: "Banana Fritter",
        description: "Pisang goreng crispy dengan topping keju.",
        price: 26000,
        imageUrl: img("photo-1576618148400-f54bed99fcfd"),
      },
      {
        categoryId: cats[4].id,
        name: "Ice Cream Affogato",
        description: "Es krim vanilla disiram espresso hangat.",
        price: 33000,
        imageUrl: img("photo-1563805042-7684c019e1cb"),
      },
    ],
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
