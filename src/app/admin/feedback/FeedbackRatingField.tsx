"use client";

import { useState } from "react";
import { RatingStars } from "@/components/ui/RatingStars";
import { Field, Select } from "@/components/ui/Field";
import { t } from "@/lib/i18n";

export function FeedbackRatingField({ initialRating }: { initialRating: number }) {
  const [rating, setRating] = useState(initialRating);

  return (
    <Field htmlFor="rating" label={t("admin.feedback.rating")}>
      <Select
        id="rating"
        name="rating"
        onChange={(event) => setRating(Number(event.target.value))}
        value={String(rating)}
      >
        {[5, 4, 3, 2, 1].map((value) => (
          <option key={value} value={value}>
            {value} / 5
          </option>
        ))}
      </Select>
      <RatingStars className="mt-1" rating={rating} />
    </Field>
  );
}
