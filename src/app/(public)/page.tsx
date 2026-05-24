import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getMenuPricing } from "@/lib/menu";
import { getPublicPanels } from "@/lib/public-panels";
import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import { Button } from "@/components/ui/Button";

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
      <RevealSection className="container-page public-hero-grid grid min-h-[calc(100svh-4.5rem)] items-center gap-10 py-10 sm:py-14">
        <div>
          <p className="text-accent mb-5 text-sm font-black tracking-[0.22em] uppercase">
            {t("home.eyebrow")}
          </p>
          <h1 className="text-5xl leading-none font-black lg:text-7xl">
            {hero?.title ?? t("home.title")}
          </h1>
          <p className="subtle mt-7 max-w-xl text-lg leading-8">
            {hero?.subtitle ?? t("home.subtitle")}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            {menuEnabled ? (
              <Button href="/menu" variant="primary">
                {t("home.cta.menu")}
              </Button>
            ) : null}
            {musicEnabled ? (
              <Button href="/live-music" variant="secondary">
                {t("home.cta.music")}
              </Button>
            ) : null}
          </div>
        </div>
        <div className="card relative h-[360px] overflow-hidden p-2 sm:h-[460px] lg:h-[560px]">
          <Image
            src={
              hero?.imageUrl ??
              "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80"
            }
            alt={t("meta.title")}
            fill
            className="rounded-lg object-cover p-2"
            priority
          />
        </div>
      </RevealSection>
      <RevealSection className="container-page page-section pt-0">
        <Stagger className="public-grid-three grid gap-4">
          {slides.map((s) => (
            <StaggerItem key={s.id}>
              <HoverLift>
                <div className="card h-full p-6">
                  <h3 className="text-xl font-black">{s.title}</h3>
                  <p className="subtle mt-2">{s.subtitle}</p>
                </div>
              </HoverLift>
            </StaggerItem>
          ))}
        </Stagger>
      </RevealSection>
      {menuEnabled ? (
        <RevealSection className="container-page page-section">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="section-title">{t("home.menuTitle")}</h2>
            <Button href="/menu" variant="secondary">
              {t("home.allMenu")}
            </Button>
          </div>
          <Stagger className="public-grid-five grid gap-5">
            {menu.map((m) => (
              <StaggerItem key={m.id}>
                <HoverLift>
                  <div className="card h-full overflow-hidden">
                    <div className="relative h-40">
                      {m.discountPercent > 0 ? (
                        <span className="absolute top-3 right-3 z-10 rounded-full bg-[#991b1b] px-2.5 py-1 text-[11px] font-black text-white">
                          -{m.discountPercent}%
                        </span>
                      ) : null}
                      {m.imageUrl && (
                        <Image src={m.imageUrl} alt={m.name} fill className="object-cover" />
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-accent text-xs font-bold">{m.category.name}</p>
                      <h3 className="mt-1 font-black">{m.name}</h3>
                      <HomeMenuPrice price={m.price} discountPercent={m.discountPercent} />
                    </div>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </RevealSection>
      ) : null}
      {musicEnabled || eventsEnabled ? (
        <RevealSection className="container-page page-section public-grid-two grid gap-5">
          {musicEnabled ? (
            <HoverLift>
              <div className="card h-full p-8">
                <p className="text-accent text-sm font-black tracking-[0.2em] uppercase">
                  {t("home.tonight")}
                </p>
                <h2 className="mt-3 text-3xl font-black lg:text-4xl">
                  {music?.performerName ?? t("home.musicFallback")}
                </h2>
                <p className="subtle mt-3">
                  {music
                    ? `${
                        music.scheduleType === "SPECIAL" && music.scheduleDate
                          ? formatDate(music.scheduleDate)
                          : weekdayLabel(music.weekday)
                      } · ${music.startTime}`
                    : t("home.scheduleFallback")}
                </p>
                <Button className="mt-7" href="/live-music" variant="primary">
                  {t("home.seeMusic")}
                </Button>
              </div>
            </HoverLift>
          ) : null}
          {eventsEnabled ? (
            <HoverLift>
              <div className="card h-full p-8">
                <p className="text-accent text-sm font-black tracking-[0.2em] uppercase">
                  {t("home.upcomingEvent")}
                </p>
                <h2 className="mt-3 text-3xl font-black lg:text-4xl">
                  {event?.title ?? t("home.eventFallback")}
                </h2>
                <p className="subtle mt-3">
                  {event
                    ? `${formatDate(event.eventDate)} · ${event.location ?? t("meta.title")}`
                    : t("home.eventEmpty")}
                </p>
                <Button
                  className="mt-7"
                  href={event ? `/events/${event.slug}` : "/events"}
                  variant="primary"
                >
                  {t("home.seeEvents")}
                </Button>
              </div>
            </HoverLift>
          ) : null}
        </RevealSection>
      ) : null}
      {galleryEnabled ? (
        <RevealSection className="container-page page-section">
          <div className="mb-8">
            <h2 className="section-title">{t("home.ambience")}</h2>
            <p className="subtle mt-4">{t("home.ambienceText")}</p>
          </div>
          <Stagger className="public-grid-three grid gap-5">
            {gallery.map((g) => (
              <StaggerItem key={g.id}>
                <HoverLift>
                  <div className="card relative h-72 overflow-hidden">
                    {g.imageUrl && (
                      <Image src={g.imageUrl} alt={g.title} fill className="object-cover" />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-5 text-white">
                      <b>{g.title}</b>
                    </div>
                  </div>
                </HoverLift>
              </StaggerItem>
            ))}
          </Stagger>
        </RevealSection>
      ) : null}
      {reservationEnabled || contactEnabled ? (
        <RevealSection className="container-page page-section">
          <div className="card public-responsive-card">
            <h2 className="section-title">{t("home.ready")}</h2>
            <p className="subtle mt-5 max-w-2xl">{contact?.address ?? t("home.findUs")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {reservationEnabled ? (
                <Button href="/reservation" variant="primary">
                  {t("home.reserveWa")}
                </Button>
              ) : null}
              {contactEnabled ? (
                <Button href="/contact" variant="secondary">
                  {t("home.contactLocation")}
                </Button>
              ) : null}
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
