import { PageHeroSkeleton } from "@/components/site/LoadingSkeletons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="container-page public-grid-two grid gap-5">
        {Array.from({ length: 2 }).map((_, index) => (
          <div className="card grid gap-4 p-8" key={index}>
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </section>
    </>
  );
}
