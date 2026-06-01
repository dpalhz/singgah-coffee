import type React from "react";
import { Quote } from "lucide-react";
import clsx from "clsx";
import { RevealSection } from "@/components/motion/Motion";
import { RatingStars } from "@/components/ui/RatingStars";
import { t } from "@/lib/i18n";
import type { HomeFeedback, HomeWidgetData } from "@/lib/landing-page-data";

export function FeedbackHorizon({ data }: { data: HomeWidgetData }) {
  if (!data.feedback.length) return null;

  const secondRow = [...data.feedback.slice(3), ...data.feedback.slice(0, 3)];

  return (
    <RevealSection className="page-section overflow-hidden">
      <div className="container-page mb-8 flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[var(--accent)] uppercase">
            {t("home.feedbackEyebrow")}
          </p>
          <h2 className="section-title">{t("home.feedbackTitle")}</h2>
        </div>
        <div className="max-w-sm">
          <p className="subtle text-sm leading-6">{t("home.feedbackSubtitle")}</p>
        </div>
      </div>

      <div className="feedback-horizon grid gap-4">
        <FeedbackMarqueeRow items={data.feedback} />
        <FeedbackMarqueeRow items={secondRow} reverse />
      </div>
    </RevealSection>
  );
}

function FeedbackMarqueeRow({
  items,
  reverse = false,
}: {
  items: HomeFeedback[];
  reverse?: boolean;
}) {
  const repeatedItems = [...items, ...items];

  return (
    <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] py-1">
      <div
        className={clsx(
          "feedback-horizon-track flex w-max gap-4",
          reverse && "feedback-horizon-track-reverse -ml-20 sm:-ml-32",
        )}
        style={
          {
            "--feedback-marquee-duration": reverse ? "54s" : "46s",
          } as React.CSSProperties
        }
      >
        {repeatedItems.map((item, index) => (
          <FeedbackCard item={item} key={`${item.id}-${index}`} />
        ))}
      </div>
    </div>
  );
}

function FeedbackCard({ item }: { item: HomeFeedback }) {
  return (
    <article className="min-h-[14rem] w-[min(82vw,22.5rem)] shrink-0 rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_92%,transparent)] p-5 shadow-[0_18px_54px_var(--shadow)] backdrop-blur transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--accent)_34%,var(--line))]">
      <div className="flex items-start justify-between gap-4">
        <RatingStars rating={item.rating} starClassName="h-4 w-4" />
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
          <Quote className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 line-clamp-4 text-sm leading-6 font-semibold text-[var(--foreground)]">
        {item.quote}
      </p>
      <div className="mt-5 flex items-end justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <CustomerAvatar item={item} />
          <div className="min-w-0">
            <h3 className="truncate text-base font-black">{item.customerName}</h3>
            {item.customerRole ? (
              <p className="subtle mt-1 truncate text-xs font-bold">{item.customerRole}</p>
            ) : null}
          </div>
        </div>
        {item.highlight ? (
          <span className="shrink-0 rounded-full bg-[color-mix(in_srgb,var(--gold)_18%,var(--card))] px-2.5 py-1 text-xs font-black text-[var(--accent)]">
            {item.highlight}
          </span>
        ) : null}
      </div>
    </article>
  );
}

function CustomerAvatar({ item }: { item: HomeFeedback }) {
  const initial = item.customerName.trim().charAt(0).toUpperCase() || "S";

  if (item.avatarUrl) {
    return (
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[var(--line)] bg-[var(--surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={item.customerName} className="h-full w-full object-cover" src={item.avatarUrl} />
      </span>
    );
  }

  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--accent)_16%,var(--card))] text-sm font-black text-[var(--accent)]">
      {initial}
    </span>
  );
}
