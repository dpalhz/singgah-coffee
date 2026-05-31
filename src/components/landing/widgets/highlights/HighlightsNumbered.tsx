import { RevealSection } from "@/components/motion/Motion";
import type { HomeWidgetData } from "@/lib/landing-page-data";

export function HighlightsNumbered({ data }: { data: HomeWidgetData }) {
  if (!data.slides.length) return null;

  return (
    <RevealSection className="container-page pt-8 sm:pt-12">
      <div className="border-line grid gap-0 overflow-hidden rounded-xl border bg-[var(--card)] md:grid-cols-3">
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
