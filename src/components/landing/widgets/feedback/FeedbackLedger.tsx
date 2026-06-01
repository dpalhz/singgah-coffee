import { Quote } from "lucide-react";
import clsx from "clsx";
import { RevealSection } from "@/components/motion/Motion";
import { RatingStars } from "@/components/ui/RatingStars";
import { formatText, t } from "@/lib/i18n";
import type { HomeFeedback, HomeWidgetData } from "@/lib/landing-page-data";

export function FeedbackLedger({ data }: { data: HomeWidgetData }) {
  if (!data.feedback.length) return null;

  const averageRating =
    data.feedback.reduce((total, feedback) => total + feedback.rating, 0) / data.feedback.length;
  const featuredFeedback = data.feedback[0];
  const ledgerFeedback = data.feedback.slice(1, 6);

  return (
    <RevealSection className="page-section bg-[color-mix(in_srgb,var(--surface)_58%,var(--background))] py-16 sm:py-20">
      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-[minmax(16rem,0.75fr)_minmax(0,1.25fr)] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[var(--accent)] uppercase">
              {t("home.feedbackEyebrow")}
            </p>
            <h2 className="section-title max-w-xl">{t("home.feedbackTitle")}</h2>
            <p className="subtle mt-4 max-w-md text-sm leading-6">{t("home.feedbackSubtitle")}</p>

            <div className="mt-7 grid max-w-sm grid-cols-[auto_1fr] gap-4 border-y border-[var(--line)] py-5">
              <strong className="text-5xl leading-none font-black">
                {averageRating.toFixed(1)}
              </strong>
              <div className="grid content-center gap-2">
                <RatingStars rating={Math.round(averageRating)} starClassName="h-4 w-4" />
                <p className="subtle text-xs font-bold">
                  {formatText("home.feedbackActiveReviews", {
                    count: String(data.feedback.length),
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <FeaturedLedgerCard feedback={featuredFeedback} />
            {ledgerFeedback.map((feedback, index) => (
              <LedgerRow feedback={feedback} index={index} key={feedback.id} />
            ))}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}

function FeaturedLedgerCard({ feedback }: { feedback: HomeFeedback }) {
  return (
    <article className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-[0_18px_54px_var(--shadow)] sm:p-7">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--accent)] via-[var(--gold)] to-[var(--success)]" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <CustomerBlock feedback={feedback} size="lg" />
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,var(--card))] text-[var(--accent)]">
          <Quote className="h-5 w-5" />
        </span>
      </div>
      <blockquote className="mt-6 text-2xl leading-tight font-black sm:text-3xl">
        {feedback.quote}
      </blockquote>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <RatingStars rating={feedback.rating} starClassName="h-4 w-4" />
        {feedback.highlight ? (
          <span className="rounded-full bg-[color-mix(in_srgb,var(--gold)_18%,var(--card))] px-3 py-1.5 text-xs font-black text-[var(--accent)]">
            {feedback.highlight}
          </span>
        ) : null}
      </div>
    </article>
  );
}

function LedgerRow({ feedback, index }: { feedback: HomeFeedback; index: number }) {
  return (
    <article
      className={clsx(
        "grid gap-4 rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--card)_86%,transparent)] p-5 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--accent)_34%,var(--line))] hover:shadow-[0_18px_44px_var(--shadow)] sm:grid-cols-[14rem_1fr] sm:p-6",
        index % 2 === 1 && "sm:ml-8",
      )}
    >
      <div className="grid content-between gap-4">
        <CustomerBlock feedback={feedback} />
        <RatingStars rating={feedback.rating} starClassName="h-3.5 w-3.5" />
      </div>
      <div>
        <p className="line-clamp-4 text-sm leading-6 font-semibold sm:text-base">
          {feedback.quote}
        </p>
        {feedback.highlight ? (
          <p className="mt-4 text-xs font-black tracking-[0.14em] text-[var(--accent)] uppercase">
            {feedback.highlight}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function CustomerBlock({ feedback, size = "sm" }: { feedback: HomeFeedback; size?: "sm" | "lg" }) {
  const initial = feedback.customerName.trim().charAt(0).toUpperCase() || "S";
  const avatarSize = size === "lg" ? "h-14 w-14" : "h-11 w-11";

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
            size === "lg" ? "text-lg" : "text-sm",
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
