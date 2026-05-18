import { Skeleton } from "@/components/ui/Skeleton";

type GridVariant = "two" | "three" | "five";

const gridClasses: Record<GridVariant, string> = {
  two: "md:grid-cols-2",
  three: "md:grid-cols-3",
  five: "md:grid-cols-3 lg:grid-cols-5",
};

export function PageHeroSkeleton() {
  return (
    <section className="container-page page-section">
      <Skeleton className="mb-5 h-4 w-28" />
      <Skeleton className="h-12 max-w-3xl md:h-16" />
      <Skeleton className="mt-5 h-5 max-w-2xl" />
      <Skeleton className="mt-3 h-5 max-w-lg" />
    </section>
  );
}

export function PublicListSkeleton({
  cards = 6,
  variant = "three",
  withImage = true,
}: {
  cards?: number;
  variant?: GridVariant;
  withImage?: boolean;
}) {
  return (
    <>
      <PageHeroSkeleton />
      <section className={`container-page grid gap-5 ${gridClasses[variant]}`}>
        {Array.from({ length: cards }).map((_, index) => (
          <article key={index} className="card overflow-hidden">
            {withImage && <Skeleton className="h-56 rounded-none" />}
            <div className="grid gap-3 p-6">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

export function HomeSkeleton() {
  return (
    <>
      <section className="container-page grid min-h-[calc(100svh-4.5rem)] items-center gap-10 py-10 md:grid-cols-[1fr_.85fr] md:py-14">
        <div>
          <Skeleton className="mb-5 h-4 w-64" />
          <Skeleton className="h-14 max-w-xl md:h-20" />
          <Skeleton className="mt-7 h-5 max-w-xl" />
          <Skeleton className="mt-3 h-5 max-w-lg" />
          <div className="mt-9 flex flex-wrap gap-3">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
        <Skeleton className="h-[360px] sm:h-[460px] md:h-[560px]" />
      </section>
      <section className="container-page page-section pt-0">
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card grid gap-3 p-6">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      </section>
      <section className="container-page page-section">
        <Skeleton className="mb-8 h-12 max-w-md" />
        <div className="grid gap-5 md:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="card overflow-hidden" key={index}>
              <Skeleton className="h-40 rounded-none" />
              <div className="grid gap-3 p-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-24" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function ReservationSkeleton() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="container-page grid gap-8 md:grid-cols-[1fr_.8fr]">
        <div className="card grid gap-4 p-6 md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
          <Skeleton className="h-12" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
          <Skeleton className="h-12" />
          <Skeleton className="h-32" />
          <Skeleton className="h-12" />
        </div>
        <aside className="card h-fit p-8">
          <Skeleton className="h-9 w-48" />
          <div className="mt-5 grid gap-4">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
          </div>
        </aside>
      </section>
    </>
  );
}

export function MapSkeleton() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="container-page">
        <div className="card overflow-hidden p-2 sm:p-3">
          <Skeleton className="h-[420px] md:h-[620px]" />
        </div>
      </section>
    </>
  );
}

export function FooterSkeleton() {
  return (
    <footer className="border-line mt-20 border-t py-10">
      <div className="container-page grid gap-8 md:grid-cols-3">
        <div>
          <Skeleton className="h-8 w-56" />
          <Skeleton className="mt-3 h-4 max-w-sm" />
        </div>
        <div className="grid gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex gap-3 md:justify-end">
          <Skeleton className="size-12" />
          <Skeleton className="size-12" />
          <Skeleton className="size-12" />
        </div>
      </div>
    </footer>
  );
}
