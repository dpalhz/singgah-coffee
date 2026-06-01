import { Star } from "lucide-react";
import clsx from "clsx";

type RatingStarsProps = {
  className?: string;
  label?: string;
  rating: number;
  starClassName?: string;
};

export function RatingStars({ className, label, rating, starClassName }: RatingStarsProps) {
  const normalizedRating = Math.max(0, Math.min(5, Math.round(rating)));
  const accessibleLabel = label ?? `${normalizedRating} dari 5 bintang`;

  return (
    <span
      aria-label={accessibleLabel}
      className={clsx("inline-flex items-center gap-1", className)}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          aria-hidden="true"
          className={clsx(
            "h-4 w-4",
            index < normalizedRating ? "fill-current text-[var(--gold)]" : "text-[var(--line)]",
            starClassName,
          )}
          key={index}
        />
      ))}
    </span>
  );
}
