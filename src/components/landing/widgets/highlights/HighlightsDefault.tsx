import { Star } from "lucide-react";
import { HoverLift, RevealSection, Stagger, StaggerItem } from "@/components/motion/Motion";
import type { HomeWidgetData } from "@/lib/landing-page-data";

export function HighlightsDefault({ data }: { data: HomeWidgetData }) {
  if (!data.slides.length) return null;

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
