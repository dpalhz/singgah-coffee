import { RevealSection } from "@/components/motion/Motion";

export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="public-page-hero">
      <div className="public-page-hero-inner">
        <RevealSection className="container-page relative z-10 py-14 sm:py-16 lg:py-20">
          {eyebrow && (
            <p className="mb-3 text-xs font-bold tracking-[0.2em] uppercase text-[var(--gold)]">
              {eyebrow}
            </p>
          )}
          <h1 className="max-w-3xl text-3xl leading-tight font-black text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description && (
            <p className="mt-4 max-w-xl text-base leading-7 text-white/65">{description}</p>
          )}
        </RevealSection>
      </div>
    </section>
  );
}
