import { Quote } from "lucide-react";
import clsx from "clsx";
import { RevealSection } from "@/components/motion/Motion";
import { RatingStars } from "@/components/ui/RatingStars";
import { t } from "@/lib/i18n";
import type { HomeFeedback, HomeWidgetData } from "@/lib/landing-page-data";

export function FeedbackSpotlight({ data }: { data: HomeWidgetData }) {
  if (!data.feedback.length) return null;

  const [featuredFeedback, ...compactFeedback] = data.feedback;

  return (
    <RevealSection className="container-page page-section">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[var(--accent)] uppercase">
            {t("home.feedbackEyebrow")}
          </p>
          <h2 className="section-title">{t("home.feedbackTitle")}</h2>
        </div>
        <p className="subtle max-w-sm text-sm leading-6">{t("home.feedbackSubtitle")}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start lg:pb-8">
        <article className="relative min-h-[28rem] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-[0_18px_54px_var(--shadow)] sm:p-8">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--accent)] via-[var(--gold)] to-[color-mix(in_srgb,#0ea5e9_70%,var(--accent))]" />
          <div className="flex items-start justify-between gap-4">
            <RatingStars rating={featuredFeedback.rating} starClassName="h-5 w-5" />
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
              <Quote className="h-5 w-5" />
            </span>
          </div>

          <blockquote className="mt-8 text-2xl leading-tight font-black sm:text-3xl">
            “{featuredFeedback.quote}”
          </blockquote>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <CustomerAvatar feedback={featuredFeedback} size="lg" />
            {featuredFeedback.highlight ? (
              <span className="rounded-full bg-[color-mix(in_srgb,var(--gold)_18%,var(--card))] px-3 py-1.5 text-xs font-black text-[var(--accent)]">
                {featuredFeedback.highlight}
              </span>
            ) : null}
          </div>
        </article>

        {compactFeedback.length ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {compactFeedback.slice(0, 4).map((feedback, index) => (
              <CompactFeedbackCard
                className={index % 2 === 1 ? "lg:translate-y-8" : undefined}
                feedback={feedback}
                key={feedback.id}
              />
            ))}
          </div>
        ) : null}
      </div>
    </RevealSection>
  );
}

function CompactFeedbackCard({
  className,
  feedback,
}: {
  className?: string;
  feedback: HomeFeedback;
}) {
  return (
    <article
      className={clsx(
        "min-h-64 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-sm transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--accent)_34%,var(--line))] hover:shadow-[0_18px_44px_var(--shadow)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <CustomerAvatar feedback={feedback} />
        <RatingStars rating={feedback.rating} starClassName="h-3.5 w-3.5" />
      </div>
      <p className="mt-5 line-clamp-5 text-sm leading-6 font-semibold">{feedback.quote}</p>
      {feedback.highlight ? (
        <p className="mt-5 text-xs font-black tracking-[0.14em] text-[var(--accent)] uppercase">
          {feedback.highlight}
        </p>
      ) : null}
    </article>
  );
}

function CustomerAvatar({ feedback, size = "sm" }: { feedback: HomeFeedback; size?: "sm" | "lg" }) {
  const initial = feedback.customerName.trim().charAt(0).toUpperCase() || "S";
  const avatarSize = size === "lg" ? "h-16 w-16" : "h-12 w-12";

  return (
    <div className="flex min-w-0 items-center gap-3">
      {feedback.avatarUrl ? (
        <span
          className={clsx(
            "shrink-0 overflow-hidden rounded-full border border-[var(--line)] bg-[var(--surface)]",
            avatarSize,
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={feedback.customerName}
            className="h-full w-full object-cover"
            src={feedback.avatarUrl}
          />
        </span>
      ) : (
        <span
          className={clsx(
            "grid shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--accent)_16%,var(--card))] font-black text-[var(--accent)]",
            avatarSize,
            size === "lg" ? "text-xl" : "text-sm",
          )}
        >
          {initial}
        </span>
      )}
      <div className="min-w-0">
        <h3 className="truncate font-black">{feedback.customerName}</h3>
        {feedback.customerRole ? (
          <p className="subtle mt-1 truncate text-xs font-bold">{feedback.customerRole}</p>
        ) : null}
      </div>
    </div>
  );
}
