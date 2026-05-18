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
    <RevealSection className="container-page page-section">
      {eyebrow && (
        <p className="text-accent mb-4 text-sm font-black tracking-[0.22em] uppercase">{eyebrow}</p>
      )}
      <h1 className="section-title max-w-4xl">{title}</h1>
      {description && <p className="subtle mt-6 max-w-2xl text-lg leading-8">{description}</p>}
    </RevealSection>
  );
}
