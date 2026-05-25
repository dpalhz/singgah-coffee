import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getMenuPricing } from "@/lib/menu";
import { getPublicPanels } from "@/lib/public-panels";
import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";
import { Coffee, IceCreamCone, Music, Calendar, MapPin, Star } from "lucide-react";

const WEEKDAY_LABEL_KEYS = {
  0: "admin.music.weekday.0",
  1: "admin.music.weekday.1",
  2: "admin.music.weekday.2",
  3: "admin.music.weekday.3",
  4: "admin.music.weekday.4",
  5: "admin.music.weekday.5",
  6: "admin.music.weekday.6",
} as const;

function weekdayLabel(weekday: number | null) {
  if (weekday === null || weekday < 0 || weekday > 6) return "-";
  return t(WEEKDAY_LABEL_KEYS[weekday as keyof typeof WEEKDAY_LABEL_KEYS]);
}

export default async function Home() {
  const panels = await getPublicPanels();
  const panelEnabled = new Map(panels.map((panel) => [panel.key, panel.isEnabled]));
  const menuEnabled = panelEnabled.get("menu") ?? true;
  const musicEnabled = panelEnabled.get("liveMusic") ?? true;
  const eventsEnabled = panelEnabled.get("events") ?? true;
  const galleryEnabled = panelEnabled.get("gallery") ?? true;
  const reservationEnabled = panelEnabled.get("reservation") ?? true;
  const contactEnabled = panelEnabled.get("contact") ?? true;

  const [slides, menu, music, event, gallery, contact] = await Promise.all([
    db.heroSlide.findMany({ where: { isActive: true }, orderBy: { displayOrder: "asc" }, take: 2 }),
    menuEnabled
      ? db.menuItem.findMany({
          where: { isAvailable: true },
          include: { category: true },
          take: 5,
          orderBy: [{ isBestSeller: "desc" }, { displayOrder: "asc" }],
        })
      : Promise.resolve([]),
    musicEnabled
      ? db.liveMusicSchedule.findFirst({
          where: { status: "SCHEDULED" },
          orderBy: [{ scheduleType: "desc" }, { scheduleDate: "asc" }, { weekday: "asc" }],
        })
      : Promise.resolve(null),
    eventsEnabled
      ? db.event.findFirst({
          where: { publicationStatus: "PUBLISHED", status: "UPCOMING" },
          include: { images: { orderBy: { displayOrder: "asc" } } },
          orderBy: { eventDate: "asc" },
        })
      : Promise.resolve(null),
    galleryEnabled ? db.galleryItem.findMany({ where: { isActive: true }, take: 3 }) : Promise.resolve([]),
    contactEnabled || reservationEnabled ? db.contactInfo.findFirst() : Promise.resolve(null),
  ]);
  const hero = slides[0];
  return (
    <>
      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section className="public-hero-section flex items-center">
        <div className="hero-content container-page public-hero-grid grid w-full items-center py-12 sm:py-16 lg:py-20">
          <div>
            <span className="badge-gold mb-5 inline-block">{t("home.eyebrow")}</span>
            <h1 className="text-3xl leading-[1.12] font-black text-white sm:text-4xl lg:text-6xl">
              {hero?.title ?? t("home.title")}
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-white/65 sm:max-w-lg">
              {hero?.subtitle ?? t("home.subtitle")}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              {menuEnabled ? (
                <Button href="/menu" variant="primary" size="lg" className="!bg-[#e8a84c] !border-[#e8a84c] !text-[#1c1210] font-bold shadow-[0_4px_20px_rgba(232,168,76,0.4)] hover:!bg-[#f0b860] hover:shadow-[0_6px_28px_rgba(232,168,76,0.5)]">
                  {t("home.cta.menu")}
                </Button>
              ) : null}
              {reservationEnabled ? (
                <Button href="/reservation" variant="secondary" size="lg" className="!border-[#e8a84c] !bg-[#e8a84c]/10 !text-[#e8a84c] font-bold hover:!bg-[#e8a84c] hover:!text-[#1c1210]">
                  {t("home.reserveWa")}
                </Button>
              ) : null}
            </div>
          </div>
          <div className="relative h-[320px] sm:h-[400px] lg:h-[480px]">
            <div className="absolute inset-0 overflow-hidden rounded-xl border border-white/8 shadow-[0_24px_64px_rgba(0,0,0,0.35)]">
              <Image
                src={
                  hero?.imageUrl ??
                  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80"
                }
                alt={t("meta.title")}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CATEGORY BAR ═══════════════ */}
      <RevealSection className="container-page relative z-10 -mt-7 mb-12 flex justify-center sm:mb-14">
        <div className="category-bar">
          <div className="category-bar-item">
            <Coffee className="h-6 w-6 text-accent" />
            <span>Hot Coffee</span>
          </div>
          <div className="category-bar-item">
            <IceCreamCone className="h-6 w-6 text-accent" />
            <span>Cold Brew</span>
          </div>
          <div className="category-bar-item">
            <Music className="h-6 w-6 text-accent" />
            <span>Live Music</span>
          </div>
          <div className="category-bar-item">
            <Calendar className="h-6 w-6 text-accent" />
            <span>Events</span>
          </div>
        </div>
      </RevealSection>

      {/* ═══════════════ INFO HIGHLIGHTS ═══════════════ */}
      <RevealSection className="container-page pt-8 sm:pt-12">
        <Stagger className="public-grid-three grid gap-4 sm:gap-5">
          {slides.map((s) => (
            <StaggerItem key={s.id}>
              <HoverLift>
                <div className="card-premium h-full p-5 sm:p-6">
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]">
                    <Star className="h-4 w-4 text-accent" />
                  </div>
                  <h3 className="text-base font-bold sm:text-lg">{s.title}</h3>
                  <p className="subtle mt-1.5 text-sm leading-relaxed">{s.subtitle}</p>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </RevealSection>

      {/* ═══════════════ MENU SECTION ═══════════════ */}
      {menuEnabled ? (
        <RevealSection className="container-page page-section">
          <div className="mb-8 text-center">
            <p className="text-accent mb-2 text-xs font-bold tracking-[0.18em] uppercase">{t("home.eyebrow")}</p>
            <h2 className="section-title">{t("home.menuTitle")}</h2>
            <div className="section-divider mt-4" />
          </div>
          <Stagger className="public-grid-five grid gap-4">
            {menu.map((m) => (
              <StaggerItem key={m.id}>
                <HoverLift>
                  <div className="card-premium group h-full">
                    <div className="relative h-36 overflow-hidden sm:h-40">
                      {m.discountPercent > 0 ? (
                        <span className="absolute top-2.5 right-2.5 z-10 rounded-full bg-gradient-to-r from-red-700 to-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          -{m.discountPercent}%
                        </span>
                      ) : null}
                      {m.imageUrl && (
                        <Image src={m.imageUrl} alt={m.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                      )}
                    </div>
                    <div className="p-3.5 sm:p-4">
                      <p className="text-accent text-[10px] font-bold tracking-wide uppercase">{m.category.name}</p>
                      <h3 className="mt-1 text-sm font-bold">{m.name}</h3>
                      <HomeMenuPrice price={m.price} discountPercent={m.discountPercent} />
                    </div>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-8 text-center">
            <Button href="/menu" variant="secondary" size="md">
              {t("home.allMenu")}
            </Button>
          </div>
        </RevealSection>
      ) : null}

      {/* ═══════════════ MUSIC & EVENTS ═══════════════ */}
      {musicEnabled || eventsEnabled ? (
        <RevealSection className="container-page page-section public-grid-two grid gap-4 sm:gap-5">
          {musicEnabled ? (
            <HoverLift>
              <div className="card-premium relative h-full overflow-hidden p-6 sm:p-7">
                <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-gradient-to-bl from-[color-mix(in_srgb,var(--accent)_6%,transparent)] to-transparent" />
                <p className="text-accent text-xs font-bold tracking-[0.18em] uppercase">
                  {t("home.tonight")}
                </p>
                <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                  {music?.performerName ?? t("home.musicFallback")}
                </h2>
                <p className="subtle mt-3 flex items-center gap-2 text-sm">
                  <Music className="h-3.5 w-3.5 text-accent" />
                  {music
                    ? `${
                        music.scheduleType === "SPECIAL" && music.scheduleDate
                          ? formatDate(music.scheduleDate)
                          : weekdayLabel(music.weekday)
                      } · ${music.startTime}`
                    : t("home.scheduleFallback")}
                </p>
                <Button className="mt-6" href="/live-music" variant="primary" size="md">
                  {t("home.seeMusic")}
                </Button>
              </div>
            </HoverLift>
          ) : null}
          {eventsEnabled ? (
            <HoverLift>
              <div className="card-premium relative h-full overflow-hidden p-6 sm:p-7">
                <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-gradient-to-bl from-[color-mix(in_srgb,var(--gold)_6%,transparent)] to-transparent" />
                <p className="text-accent text-xs font-bold tracking-[0.18em] uppercase">
                  {t("home.upcomingEvent")}
                </p>
                <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                  {event?.title ?? t("home.eventFallback")}
                </h2>
                <p className="subtle mt-3 flex items-center gap-2 text-sm">
                  <Calendar className="h-3.5 w-3.5 text-accent" />
                  {event
                    ? `${formatDate(event.eventDate)} · ${event.location ?? t("meta.title")}`
                    : t("home.eventEmpty")}
                </p>
                <Button
                  className="mt-6"
                  href={event ? `/events/${event.slug}` : "/events"}
                  variant="primary"
                  size="md"
                >
                  {t("home.seeEvents")}
                </Button>
              </div>
            </HoverLift>
          ) : null}
        </RevealSection>
      ) : null}

      {/* ═══════════════ GALLERY / AMBIENCE ═══════════════ */}
      {galleryEnabled ? (
        <RevealSection className="container-page page-section pt-0">
          <div className="mb-8 text-center">
            <p className="text-accent mb-2 text-xs font-bold tracking-[0.18em] uppercase">Gallery</p>
            <h2 className="section-title">{t("home.ambience")}</h2>
            <p className="subtle mx-auto mt-3 max-w-md text-sm">{t("home.ambienceText")}</p>
            <div className="section-divider mt-4" />
          </div>
          <Stagger className="public-grid-three grid gap-4 sm:gap-5">
            {gallery.map((g) => (
              <StaggerItem key={g.id}>
                <HoverLift>
                  <div className="card-premium group relative h-64 overflow-hidden sm:h-72">
                    {g.imageUrl && (
                      <Image src={g.imageUrl} alt={g.title} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="text-sm font-bold">{g.title}</p>
                    </div>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </RevealSection>
      ) : null}

      {/* ═══════════════ CTA / RESERVE ═══════════════ */}
      {reservationEnabled || contactEnabled ? (
        <RevealSection className="container-page pb-16 pt-6">
          <div className="cta-banner text-center text-white">
            <div className="relative z-10 py-4">
              <h2 className="text-2xl font-bold sm:text-3xl">{t("home.ready")}</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/55">{contact?.address ?? t("home.findUs")}</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                {reservationEnabled ? (
                  <Button href="/reservation" variant="primary" size="lg" className="!bg-[var(--accent)] !border-[var(--accent)] !text-white font-semibold shadow-lg shadow-[var(--accent)]/30 hover:!bg-[#d4882f] hover:shadow-xl">
                    {t("home.reserveWa")}
                  </Button>
                ) : null}
                {contactEnabled ? (
                  <Button href="/contact" variant="secondary" size="lg" prefix={<MapPin className="h-4 w-4" />} className="!border-2 !border-white !bg-transparent !text-white font-semibold hover:!bg-white hover:!text-[var(--primary)]">
                    Lokasi & Kontak
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </RevealSection>
      ) : null}
    </>
  );
}

function HomeMenuPrice({
  price,
  discountPercent,
}: {
  price: { toString(): string };
  discountPercent: number;
}) {
  const pricing = getMenuPricing(price, discountPercent);

  if (!pricing.hasDiscount) {
    return <p className="mt-2 font-bold">{formatPrice(price.toString())}</p>;
  }

  return (
    <div className="mt-2">
      <p className="font-black text-[#991b1b]">{formatPrice(String(pricing.finalPrice))}</p>
      <p className="subtle text-xs font-bold line-through">{formatPrice(price.toString())}</p>
    </div>
  );
}
