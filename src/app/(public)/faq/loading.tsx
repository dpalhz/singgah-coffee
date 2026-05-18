import { PageHeroSkeleton } from "@/components/site/LoadingSkeletons";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="container-page grid gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="card p-6">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="mt-4 h-4 w-full" />
          </div>
        ))}
      </section>
    </>
  );
}
