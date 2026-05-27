import { Star } from "lucide-react";
import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import type { HomeWidgetData } from "@/lib/landing-page-data";

export function HighlightsWidget({
  data,
  templateKey,
}: {
  data: HomeWidgetData;
  templateKey?: string;
}) {
  if (!data.slides.length) return null;

  if (templateKey === "numbered") {
    return (
      <RevealSection className="container-page pt-8 sm:pt-12">
        <div className="border-line grid gap-0 overflow-hidden rounded-xl border bg-white md:grid-cols-3">
          {data.slides.map((slide, index) => (
            <div
              className="border-line min-w-0 border-b p-5 last:border-b-0 sm:p-6 md:border-r md:border-b-0 md:last:border-r-0"
              key={slide.id}
            >
              <p className="text-accent text-xs font-black tracking-[0.18em] uppercase">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-lg font-black">{slide.title}</h3>
              <p className="subtle mt-2 text-sm leading-6">{slide.subtitle}</p>
            </div>
          ))}
        </div>
      </RevealSection>
    );
  }

  return (
    <RevealSection className="container-page pt-8 sm:pt-12">
      <Stagger className="public-grid-three grid gap-4 sm:gap-5">
        {data.slides.map((slide) => (
          <StaggerItem key={slide.id}>
            <HoverLift>
              <div className="card-premium h-full p-5 sm:p-6">
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))]">
                  <Star className="text-accent h-4 w-4" />
                </div>
                <h3 className="text-base font-bold sm:text-lg">{slide.title}</h3>
                <p className="subtle mt-1.5 text-sm leading-relaxed">{slide.subtitle}</p>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    </RevealSection>
  );
}
